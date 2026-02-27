import json
import logging
import time
from pathlib import Path
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.messages import BaseMessage
from langchain_core.outputs import LLMResult


_logger = logging.getLogger("rag.graph")


def setup_graph_file_logger(log_path: str = "logs/rag_graph.log"):
    Path(log_path).parent.mkdir(parents=True, exist_ok=True)
    handler = logging.FileHandler(log_path)
    handler.setFormatter(logging.Formatter("%(message)s"))
    _logger.addHandler(handler)
    _logger.setLevel(logging.INFO)
    _logger.propagate = False


def _log(event: str, **kwargs):
    _logger.info(json.dumps({"ts": time.time(), "event": event, **kwargs}))


def _msg_text(msg: BaseMessage) -> str:
    """Extract plain text from a message, handling tool call content."""
    if isinstance(msg.content, str):
        return msg.content[:500]
    if isinstance(msg.content, list):
        parts = [b.get("text", "") for b in msg.content if isinstance(b, dict) and b.get("type") == "text"]
        return " ".join(parts)[:500]
    return ""


class GraphFileLogger(BaseCallbackHandler):

    def on_chain_start(self, serialized, inputs, **kwargs):
        name = (serialized or {}).get("name", "unknown")
        _log("chain_start", node=name)

    def on_chain_end(self, outputs, **kwargs):
        _log("chain_end")

    def on_tool_start(self, serialized, input_str, **kwargs):
        name = (serialized or {}).get("name", "unknown")
        _log("tool_start", tool=name, input=input_str[:300])

    def on_tool_end(self, output, **kwargs):
        _log("tool_end", output=str(output)[:300])

    def on_tool_error(self, error, **kwargs):
        _log("tool_error", error=str(error))

    def on_chat_model_start(self, serialized, messages, **kwargs):
        """Called for chat models — gives us the actual messages sent to the LLM."""
        model = (serialized or {}).get("name", "unknown")
        # messages is a list of lists (one per completion requested)
        last_messages = messages[0] if messages else []
        formatted = [
            {"role": msg.type, "content": _msg_text(msg)}
            for msg in last_messages
        ]
        _log("llm_input", model=model, messages=formatted)

    def on_llm_end(self, response: LLMResult, **kwargs):
        usage = {}
        if response.llm_output:
            usage = response.llm_output.get("token_usage", {})

        # Extract the text the model actually replied with
        outputs = []
        for gen_list in response.generations:
            for gen in gen_list:
                text = getattr(gen, "text", None) or ""
                # For ChatGenerations the message is richer
                msg = getattr(gen, "message", None)
                if msg:
                    text = _msg_text(msg)
                    tool_calls = getattr(msg, "tool_calls", [])
                    if tool_calls:
                        outputs.append({
                            "type": "tool_calls",
                            "calls": [{"name": tc["name"], "args": tc["args"]} for tc in tool_calls]
                        })
                        continue
                outputs.append({"type": "text", "content": text[:500]})

        _log("llm_output", token_usage=usage, outputs=outputs)

    def on_llm_error(self, error, **kwargs):
        _log("llm_error", error=str(error))

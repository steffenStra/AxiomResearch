
from pathlib import Path
from click import prompt
from jinja2 import Environment, FileSystemLoader, select_autoescape
from langchain_core.prompts import ChatPromptTemplate

jinja_env = Environment(
    loader=FileSystemLoader("app/prompts"),
    autoescape=False,
    trim_blocks=True,
    lstrip_blocks=True,
)

class PromptLoader:
    def __init__(self):
        pass

    def load_template(self, template_name: str, **kwargs) -> str:
        template = jinja_env.get_template(template_name)
        rendered = template.render(**kwargs)
        return ChatPromptTemplate.from_template(rendered)
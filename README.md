# AxiomResearch
Software for storing research paper and articles and improve skills and architecture on it. 



## Installation

### Database Init
uv run alembic init alembic

uv run alembic revision --autogenerate -m "create papers table"


### Backend
Install uv
curl -LsSf https://astral.sh/uv/install.sh | sh

Create vend and install
uv sync

Start the app
uv run uvicorn app.main:app --reload



import os
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse

from app.routes import cep

app = FastAPI(
    title="Consulta CEP",
    description="API para consulta de CEP utilizando a BrasilAPI",
    version="1.0.0",
)

# Diretórios de templates e arquivos estáticos
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")

# Registra as rotas da API
app.include_router(cep.router)


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """Página inicial com formulário de consulta de CEP."""
    return templates.TemplateResponse("index.html", {"request": request})

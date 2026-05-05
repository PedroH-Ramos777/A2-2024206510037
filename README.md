# 📍 Consulta CEP

Aplicação web para consulta de CEP brasileiros, construída com **FastAPI** e interface HTML moderna.  
Utiliza a [BrasilAPI](https://brasilapi.com.br/) como fonte de dados.

## ✨ Funcionalidades

- 🔍 Consulta de CEP com dados completos (logradouro, bairro, cidade, estado)
- 🎭 Máscara automática de CEP no input
- 📜 Histórico de consultas recentes (localStorage)
- 🌙 Design dark mode com glassmorphism
- 📱 Totalmente responsivo (mobile-first)
- 🚀 Pronto para deploy no **Render** e **Google Cloud Run**

## 🛠 Tecnologias

- **Backend**: FastAPI + HTTPX (async)
- **Frontend**: HTML5, CSS3 (vanilla), JavaScript (vanilla)
- **Templates**: Jinja2
- **API**: [BrasilAPI CEP v1](https://brasilapi.com.br/docs#tag/CEP)

## 🚀 Executar Localmente

### Pré-requisitos
- Python 3.10+

### Instalação

```bash
# Criar e ativar ambiente virtual
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt

# Executar
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Acesse: **http://localhost:8000**

### Documentação da API

- Swagger UI: **http://localhost:8000/docs**
- ReDoc: **http://localhost:8000/redoc**

## 🌐 Deploy

### Render

1. Faça push do código para o GitHub
2. No [Render](https://render.com), crie um **New Web Service**
3. Conecte o repositório
4. Configure:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Environment**: Python 3

### Google Cloud Run

```bash
# Build da imagem Docker
docker build -t consulta-cep .

# Tag para o Container Registry
docker tag consulta-cep gcr.io/SEU_PROJETO/consulta-cep

# Push
docker push gcr.io/SEU_PROJETO/consulta-cep

# Deploy no Cloud Run
gcloud run deploy consulta-cep \
  --image gcr.io/SEU_PROJETO/consulta-cep \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## 📁 Estrutura do Projeto

```
├── app/
│   ├── __init__.py
│   ├── main.py              # Aplicação FastAPI
│   ├── routes/
│   │   ├── __init__.py
│   │   └── cep.py           # Rota de consulta de CEP
│   ├── templates/
│   │   └── index.html        # Template HTML principal
│   └── static/
│       ├── css/
│       │   └── style.css     # Estilos (dark glassmorphism)
│       └── js/
│           └── app.js        # Lógica do frontend
├── Dockerfile                # Container para Cloud Run
├── render.yaml               # Config para Render
├── requirements.txt          # Dependências Python
└── README.md
```

## 📝 API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/` | Página principal (HTML) |
| `GET` | `/api/cep/{cep}` | Consulta CEP via API JSON |

### Exemplo de resposta

```json
{
  "cep": "01001000",
  "state": "SP",
  "city": "São Paulo",
  "neighborhood": "Sé",
  "street": "Praça da Sé",
  "service": "open-cep"
}
```

## 📄 Licença

Este projeto foi desenvolvido para fins acadêmicos.

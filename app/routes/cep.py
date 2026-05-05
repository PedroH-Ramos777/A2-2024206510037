import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/api", tags=["CEP"])

BRASILAPI_BASE_URL = "https://brasilapi.com.br/api/cep/v1"


class CepResponse(BaseModel):
    """Modelo de resposta para consulta de CEP."""
    cep: str
    state: str
    city: str
    neighborhood: str
    street: str
    service: str


class CepErrorResponse(BaseModel):
    """Modelo de resposta para erro na consulta de CEP."""
    error: bool = True
    message: str


@router.get(
    "/cep/{cep}",
    response_model=CepResponse,
    summary="Consultar CEP",
    description="Consulta um CEP brasileiro utilizando a BrasilAPI e retorna os dados de endereço.",
    responses={
        200: {"model": CepResponse, "description": "Dados do endereço encontrados"},
        400: {"model": CepErrorResponse, "description": "CEP inválido"},
        404: {"model": CepErrorResponse, "description": "CEP não encontrado"},
        502: {"model": CepErrorResponse, "description": "Erro ao consultar a API externa"},
    },
)
async def consultar_cep(cep: str):
    """
    Consulta um CEP na BrasilAPI.

    - **cep**: CEP com 8 dígitos (com ou sem hífen)
    """
    # Remove caracteres não numéricos
    cep_limpo = "".join(filter(str.isdigit, cep))

    if len(cep_limpo) != 8:
        raise HTTPException(
            status_code=400,
            detail={"error": True, "message": "CEP inválido. Informe um CEP com 8 dígitos."},
        )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{BRASILAPI_BASE_URL}/{cep_limpo}")

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail={"error": True, "message": f"CEP {cep_limpo} não encontrado."},
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={"error": True, "message": "Erro ao consultar a BrasilAPI."},
            )

        data = response.json()
        return CepResponse(**data)

    except httpx.RequestError as e:
        raise HTTPException(
            status_code=502,
            detail={"error": True, "message": f"Erro de conexão com a BrasilAPI: {str(e)}"},
        )

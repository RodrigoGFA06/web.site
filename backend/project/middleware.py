import logging

from django.http import JsonResponse

logger = logging.getLogger(__name__)


class ApiJsonErrorMiddleware:
    """Garante que erros inesperados em /api/ voltem como JSON (e não HTML),
    para que o frontend consiga mostrar uma mensagem em vez de quebrar."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        if request.path.startswith("/api/"):
            logger.exception("Erro não tratado em %s", request.path, exc_info=exception)
            return JsonResponse({"error": "Erro interno do servidor."}, status=500)
        return None

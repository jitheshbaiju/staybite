from django.conf import settings
from django.contrib import admin
from django.http import HttpResponse, JsonResponse
from django.urls import include, path, re_path


def spa_index_view(request):
    index_file = settings.FRONTEND_DIST_DIR / 'index.html'
    if index_file.is_file():
        return HttpResponse(index_file.read_text(encoding='utf-8'), content_type='text/html')
    return JsonResponse(
        {'detail': 'Frontend build not found. Run `npm --prefix Staybite run build`.'},
        status=404,
    )


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('accounts.urls')),
    path('api/', include('core.urls')),
    re_path(r'^(?!api/|admin/|static/).*$', spa_index_view, name='spa-index'),
]

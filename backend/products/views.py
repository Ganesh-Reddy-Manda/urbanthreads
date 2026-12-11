from rest_framework import generics
from rest_framework.exceptions import NotAuthenticated, PermissionDenied
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend

from users.permissions import IsSeller

from .filters import ProductFilter
from .models import Product
from .pagination import ProductPagination
from .serializers import ProductSerializer


def get_visible_products_for_user(user):
    """Only logged-in users can see Designer Line products."""
    if user and user.is_authenticated:
        return Product.objects.all()
    return Product.objects.filter(is_designer=False)


class ProductListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductSerializer
    pagination_class = ProductPagination
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['title', 'brand']
    ordering_fields = ['price', 'rating', 'id']
    ordering = ['id']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsSeller()]
        return [AllowAny()]

    def get_queryset(self):
        is_designer_param = self.request.query_params.get('is_designer', '').lower()
        if is_designer_param in ('true', '1', 'yes') and not self.request.user.is_authenticated:
            raise NotAuthenticated('Authentication required to view the Designer Line.')
        return get_visible_products_for_user(self.request.user).select_related('seller')

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProductSerializer
    queryset = Product.objects.select_related('seller').all()

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [IsSeller()]
        return [AllowAny()]

    def get_object(self):
        obj = super().get_object()
        if self.request.method == 'GET':
            if obj.is_designer and not self.request.user.is_authenticated:
                raise NotAuthenticated('Login required to view Designer Line products.')
        else:
            if obj.seller_id != self.request.user.id:
                raise PermissionDenied('You do not own this product.')
        return obj

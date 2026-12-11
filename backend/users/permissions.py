from rest_framework.permissions import BasePermission


class IsSeller(BasePermission):
    """Allow access only to authenticated users whose user_type is 'seller'."""

    message = 'Only seller accounts can perform this action.'

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.user_type == 'seller'
        )

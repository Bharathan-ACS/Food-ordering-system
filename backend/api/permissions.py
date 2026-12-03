from rest_framework.permissions import BasePermission, SAFE_METHODS
class IsAdminUserRole(BasePermission):
 def has_permission(self,request,view):
  return bool(request.user and request.user.is_authenticated and (request.user.is_staff or (hasattr(request.user,'profile') and request.user.profile.role=='admin')))
class IsOwnerOrAdmin(BasePermission):
 def has_object_permission(self,request,view,obj):
  return bool(request.user.is_staff or (hasattr(request.user,'profile') and request.user.profile.role=='admin') or getattr(obj,'customer_id',None)==request.user.id)

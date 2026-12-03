from django.urls import path,include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView
from .views import RegisterView,MeView,CategoryViewSet,FoodViewSet,CartView,CheckoutView,OrderViewSet,AdminOrderViewSet,AdminCustomersView,ReviewViewSet
router=DefaultRouter(); router.register('categories',CategoryViewSet); router.register('foods',FoodViewSet); router.register('orders',OrderViewSet,basename='orders'); router.register('admin/orders',AdminOrderViewSet,basename='admin-orders'); router.register('reviews',ReviewViewSet,basename='reviews')
urlpatterns=[path('admin/customers/',AdminCustomersView.as_view()),path('auth/register/',RegisterView.as_view()),path('auth/token/',TokenObtainPairView.as_view()),path('auth/token/refresh/',TokenRefreshView.as_view()),path('auth/me/',MeView.as_view()),path('cart/',CartView.as_view()),path('checkout/',CheckoutView.as_view())]+router.urls

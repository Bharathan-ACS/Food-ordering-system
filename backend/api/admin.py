from django.contrib import admin
from .models import Profile,Category,FoodItem,Cart,CartItem,Order,OrderItem,Review
admin.site.register([Profile,Category,FoodItem,Cart,CartItem,Order,OrderItem,Review])

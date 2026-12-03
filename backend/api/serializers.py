from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile,Category,FoodItem,Cart,CartItem,Order,OrderItem,Review

class UserSerializer(serializers.ModelSerializer):
 role=serializers.SerializerMethodField()
 phone=serializers.SerializerMethodField()
 address=serializers.SerializerMethodField()
 def get_role(self,obj):
  if obj.is_staff: return 'admin'
  return getattr(getattr(obj,'profile',None),'role','customer')
 def get_phone(self,obj): return getattr(getattr(obj,'profile',None),'phone','')
 def get_address(self,obj): return getattr(getattr(obj,'profile',None),'address','')
 class Meta: model=User; fields=['id','username','email','first_name','last_name','role','phone','address']
class RegisterSerializer(serializers.ModelSerializer):
 password=serializers.CharField(write_only=True,min_length=8)
 phone=serializers.CharField(write_only=True,required=False,allow_blank=True)
 address=serializers.CharField(write_only=True,required=False,allow_blank=True)
 class Meta: model=User; fields=['username','email','password','first_name','last_name','phone','address']
 def create(self,validated_data):
  phone=validated_data.pop('phone',''); address=validated_data.pop('address','')
  user=User.objects.create_user(**validated_data)
  Profile.objects.create(user=user,role='customer',phone=phone,address=address)
  Cart.objects.create(customer=user)
  return user
class CategorySerializer(serializers.ModelSerializer):
 class Meta: model=Category; fields='__all__'
class FoodSerializer(serializers.ModelSerializer):
 category_name=serializers.CharField(source='category.name',read_only=True)
 category=serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(),allow_null=True,required=False)
 class Meta: model=FoodItem; fields=['id','name','description','price','category','category_name','image_url','is_available','created_at']
class CartItemSerializer(serializers.ModelSerializer):
 food=FoodSerializer(read_only=True)
 food_id=serializers.PrimaryKeyRelatedField(source='food',queryset=FoodItem.objects.filter(is_available=True),write_only=True)
 subtotal=serializers.DecimalField(max_digits=10,decimal_places=2,read_only=True)
 class Meta: model=CartItem; fields=['id','food','food_id','quantity','subtotal']
class OrderItemSerializer(serializers.ModelSerializer):
 subtotal=serializers.DecimalField(max_digits=10,decimal_places=2,read_only=True)
 class Meta: model=OrderItem; fields=['id','food_name','unit_price','quantity','subtotal']
class OrderSerializer(serializers.ModelSerializer):
 items=OrderItemSerializer(many=True,read_only=True)
 customer_name=serializers.CharField(source='customer.username',read_only=True)
 class Meta: model=Order; fields=['id','customer','customer_name','status','total','delivery_address','payment_method','created_at','items']; read_only_fields=['customer','total','status']
class ReviewSerializer(serializers.ModelSerializer):
 customer_name=serializers.CharField(source='customer.username',read_only=True)
 class Meta: model=Review; fields=['id','food','customer','customer_name','rating','comment','created_at']; read_only_fields=['customer']

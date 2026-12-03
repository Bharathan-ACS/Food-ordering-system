from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator

class Profile(models.Model):
 ROLE_CHOICES=(('admin','Admin'),('customer','Customer'))
 user=models.OneToOneField(User,on_delete=models.CASCADE,related_name='profile')
 role=models.CharField(max_length=12,choices=ROLE_CHOICES,default='customer')
 phone=models.CharField(max_length=20,blank=True)
 address=models.TextField(blank=True)
 def __str__(self): return f'{self.user.username} ({self.role})'

class Category(models.Model):
 name=models.CharField(max_length=80,unique=True)
 def __str__(self): return self.name

class FoodItem(models.Model):
 name=models.CharField(max_length=120)
 description=models.TextField(blank=True)
 price=models.DecimalField(max_digits=9,decimal_places=2,validators=[MinValueValidator(0)])
 category=models.ForeignKey(Category,on_delete=models.SET_NULL,null=True,blank=True,related_name='foods')
 image_url=models.URLField(blank=True)
 is_available=models.BooleanField(default=True)
 created_at=models.DateTimeField(auto_now_add=True)
 updated_at=models.DateTimeField(auto_now=True)
 class Meta: ordering=['name']
 def __str__(self): return self.name

class Cart(models.Model):
 customer=models.OneToOneField(User,on_delete=models.CASCADE,related_name='cart')
 updated_at=models.DateTimeField(auto_now=True)
 def __str__(self): return f'Cart - {self.customer.username}'

class CartItem(models.Model):
 cart=models.ForeignKey(Cart,on_delete=models.CASCADE,related_name='items')
 food=models.ForeignKey(FoodItem,on_delete=models.CASCADE)
 quantity=models.PositiveIntegerField(default=1,validators=[MinValueValidator(1)])
 class Meta: unique_together=('cart','food')
 @property
 def subtotal(self): return self.food.price*self.quantity

class Order(models.Model):
 STATUS_CHOICES=(('placed','Placed'),('confirmed','Confirmed'),('preparing','Preparing'),('out_for_delivery','Out for delivery'),('delivered','Delivered'),('cancelled','Cancelled'))
 customer=models.ForeignKey(User,on_delete=models.PROTECT,related_name='orders')
 status=models.CharField(max_length=24,choices=STATUS_CHOICES,default='placed')
 total=models.DecimalField(max_digits=10,decimal_places=2,default=0)
 delivery_address=models.TextField()
 payment_method=models.CharField(max_length=30,default='Cash on Delivery')
 created_at=models.DateTimeField(auto_now_add=True)
 updated_at=models.DateTimeField(auto_now=True)
 class Meta: ordering=['-created_at']
 def __str__(self): return f'Order #{self.id}'

class OrderItem(models.Model):
 order=models.ForeignKey(Order,on_delete=models.CASCADE,related_name='items')
 food_name=models.CharField(max_length=120)
 unit_price=models.DecimalField(max_digits=9,decimal_places=2)
 quantity=models.PositiveIntegerField()
 @property
 def subtotal(self): return self.unit_price*self.quantity

class Review(models.Model):
 customer=models.ForeignKey(User,on_delete=models.CASCADE,related_name='reviews')
 food=models.ForeignKey(FoodItem,on_delete=models.CASCADE,related_name='reviews')
 rating=models.PositiveSmallIntegerField(validators=[MinValueValidator(1),MaxValueValidator(5)])
 comment=models.TextField(blank=True)
 created_at=models.DateTimeField(auto_now_add=True)
 class Meta: unique_together=('customer','food')

from decimal import Decimal
from django.contrib.auth.models import User
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics, viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import action
from .models import Profile, Category, FoodItem, Cart, CartItem, Order, OrderItem, Review
from .serializers import RegisterSerializer, UserSerializer, CategorySerializer, FoodSerializer, CartItemSerializer, OrderSerializer, ReviewSerializer
from .permissions import IsAdminUserRole


def request_is_admin(request):
    return bool(request.user.is_staff or (hasattr(request.user, 'profile') and request.user.profile.role == 'admin'))


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        for field in ['first_name', 'last_name', 'email']:
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()
        profile, _ = Profile.objects.get_or_create(user=user)
        for field in ['phone', 'address']:
            if field in request.data:
                setattr(profile, field, request.data[field])
        profile.save()
        return Response(UserSerializer(user).data)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method not in ['GET', 'HEAD', 'OPTIONS']:
            return [IsAdminUserRole()]
        return [AllowAny()]


class FoodViewSet(viewsets.ModelViewSet):
    queryset = FoodItem.objects.select_related('category').all()
    serializer_class = FoodSerializer

    def get_permissions(self):
        if self.request.method not in ['GET', 'HEAD', 'OPTIONS']:
            return [IsAdminUserRole()]
        return [AllowAny()]

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.query_params.get('available') == 'true':
            qs = qs.filter(is_available=True)
        cat = self.request.query_params.get('category')
        if cat:
            qs = qs.filter(category_id=cat)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(name__icontains=search)
        return qs


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get_cart(self, user):
        return Cart.objects.get_or_create(customer=user)[0]

    def get(self, request):
        cart = self.get_cart(request.user)
        items = cart.items.select_related('food').all()
        data = CartItemSerializer(items, many=True).data
        total = sum((item.subtotal for item in items), Decimal('0.00'))
        return Response({'items': data, 'total': str(total)})

    def post(self, request):
        cart = self.get_cart(request.user)
        food = get_object_or_404(FoodItem, id=request.data.get('food_id'), is_available=True)
        quantity = max(1, int(request.data.get('quantity', 1)))
        item, created = CartItem.objects.get_or_create(cart=cart, food=food, defaults={'quantity': quantity})
        if not created:
            item.quantity += quantity
            item.save()
        return self.get(request)

    def patch(self, request):
        item = get_object_or_404(CartItem, id=request.data.get('item_id'), cart=self.get_cart(request.user))
        quantity = int(request.data.get('quantity', 1))
        if quantity < 1:
            item.delete()
        else:
            item.quantity = quantity
            item.save()
        return self.get(request)

    def delete(self, request):
        item = get_object_or_404(CartItem, id=request.data.get('item_id'), cart=self.get_cart(request.user))
        item.delete()
        return self.get(request)


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        cart = Cart.objects.filter(customer=request.user).first()
        if not cart or not cart.items.exists():
            return Response({'detail': 'Your cart is empty.'}, status=400)
        profile = getattr(request.user, 'profile', None)
        address = request.data.get('delivery_address') or (profile.address if profile else '')
        if not address.strip():
            return Response({'detail': 'Please provide a delivery address.'}, status=400)
        order = Order.objects.create(customer=request.user, delivery_address=address, payment_method='Cash on Delivery')
        total = Decimal('0.00')
        for cart_item in cart.items.select_related('food'):
            OrderItem.objects.create(order=order, food_name=cart_item.food.name, unit_price=cart_item.food.price, quantity=cart_item.quantity)
            total += cart_item.food.price * cart_item.quantity
        order.total = total
        order.save()
        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=201)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Order.objects.prefetch_related('items').select_related('customer')
        if request_is_admin(self.request):
            return qs
        return qs.filter(customer=self.request.user)


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.prefetch_related('items').select_related('customer')
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUserRole]
    http_method_names = ['get', 'patch', 'head', 'options']

    @action(detail=False, methods=['get'])
    def stats(self, request):
        orders = Order.objects.all()
        revenue = orders.exclude(status='cancelled').aggregate(value=Sum('total'))['value'] or 0
        customer_count = User.objects.filter(is_staff=False, profile__role='customer').count()
        return Response({
            'total_orders': orders.count(),
            'total_revenue': str(revenue),
            'total_customers': customer_count,
            'total_food_items': FoodItem.objects.count(),
            'pending_orders': orders.filter(status__in=['placed', 'confirmed', 'preparing']).count(),
            'recent_orders': OrderSerializer(orders[:5], many=True).data,
        })


class AdminCustomersView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        users = User.objects.filter(is_staff=False, profile__role='customer').select_related('profile').order_by('-date_joined')
        return Response(UserSerializer(users, many=True).data)


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Review.objects.select_related('customer')
        food_id = self.request.query_params.get('food')
        return queryset.filter(food_id=food_id) if food_id else queryset.none()

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

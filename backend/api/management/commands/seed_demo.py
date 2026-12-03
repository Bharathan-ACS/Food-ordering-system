from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import Profile,Category,FoodItem,Cart

class Command(BaseCommand):
 help='Create demo food categories and menu items. Does not create a default admin password.'
 def handle(self,*args,**kwargs):
  data={
   'Mains':[('Garden pesto pasta','Basil pesto, parmesan and toasted seeds',289,'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900'),('Grilled paneer bowl','Smoky paneer, rice and fresh greens',249,'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900'),('Classic veggie burger','Crisp vegetables, house sauce and fries',219,'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=900')],
   'Small plates':[('Loaded potato wedges','Golden wedges with herbs and dip',159,'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900'),('Crispy corn bites','Crunchy sweet corn with house seasoning',139,'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900')],
   'Drinks':[('Fresh lime cooler','Fresh lime, mint and a little sparkle',99,'https://images.unsplash.com/photo-1513558161293-cfaf765edfd47?w=900')],
  }
  count=0
  for cname,items in data.items():
   cat,_=Category.objects.get_or_create(name=cname)
   for name,desc,price,url in items:
    _,created=FoodItem.objects.get_or_create(name=name,defaults={'description':desc,'price':price,'category':cat,'image_url':url,'is_available':True})
    count+=int(created)
  self.stdout.write(self.style.SUCCESS(f'Demo menu ready. {count} new food items created.'))

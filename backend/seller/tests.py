from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework.test import APITestCase

from orders.models import Order
from products.models import Product

User = get_user_model()


class UrbanThreadsAPITestCase(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_products', '--with-orders')

    def _login(self, username, password='secret123'):
        res = self.client.post('/api/users/login/', {
            'username': username,
            'password': password,
        }, format='json')
        self.assertEqual(res.status_code, 200)
        return res.data

    def _auth(self, access_token):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')

    def test_visitor_product_visibility_and_designer_401(self):
        res = self.client.get('/api/products/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['count'], 48)
        self.assertEqual(len(res.data['results']), 5)
        self.assertIn('imageUrl', res.data['results'][0])
        self.assertEqual(res.data['results'][0]['designer_note'], '')

        res_designer = self.client.get('/api/products/?is_designer=true&page_size=6')
        self.assertEqual(res_designer.status_code, 401)

        res_designer_item = self.client.get('/api/products/9/')
        self.assertEqual(res_designer_item.status_code, 401)

        # Broken token must fail with 401
        self._auth('invalid.jwt.token')
        res_bad = self.client.get('/api/products/')
        self.assertEqual(res_bad.status_code, 401)

    def test_register_login_logout_flow(self):
        # Register returns 201 without tokens
        res_reg = self.client.post('/api/users/register/', {
            'username': 'Meera',
            'email': 'meera@example.com',
            'password': 'password123',
            'user_type': 'customer',
        }, format='json')
        self.assertEqual(res_reg.status_code, 201)
        self.assertEqual(res_reg.data, {'message': 'Account created!'})

        # Duplicate username returns field error
        res_dup = self.client.post('/api/users/register/', {
            'username': 'Priya',
            'password': 'password123',
        }, format='json')
        self.assertEqual(res_dup.status_code, 400)
        self.assertIn('username', res_dup.data)

        # Bad login returns detail error
        res_bad = self.client.post('/api/users/login/', {
            'username': 'Priya',
            'password': 'wrong',
        }, format='json')
        self.assertEqual(res_bad.status_code, 401)
        self.assertIn('detail', res_bad.data)

        # Valid login + logout blacklists refresh token
        tokens = self._login('Meera', 'password123')
        res_out = self.client.post('/api/users/logout/', {
            'refresh': tokens['refresh'],
        }, format='json')
        self.assertEqual(res_out.status_code, 205)

    def test_logged_in_catalog_filters_and_designer_line(self):
        tokens = self._login('Arjun')
        self._auth(tokens['access'])

        res_all = self.client.get('/api/products/')
        self.assertEqual(res_all.status_code, 200)
        self.assertEqual(res_all.data['count'], 54)
        self.assertEqual(res_all.data['total_pages'], 11)

        res_designer = self.client.get('/api/products/?is_designer=true&page_size=6')
        self.assertEqual(res_designer.status_code, 200)
        ids = {item['id'] for item in res_designer.data['results']}
        self.assertEqual(ids, {9, 11, 18, 20, 42, 50})
        for item in res_designer.data['results']:
            self.assertTrue(item['designer_note'])

        # Category counts
        self.assertEqual(self.client.get('/api/products/?category=Men').data['count'], 15)
        self.assertEqual(self.client.get('/api/products/?category=Women').data['count'], 14)
        self.assertEqual(self.client.get('/api/products/?category=Footwear').data['count'], 13)
        self.assertEqual(self.client.get('/api/products/?category=Accessories').data['count'], 12)
        self.assertEqual(self.client.get('/api/products/?category=Kids').data['count'], 0)

        # Ordering & search & ignored params
        res_desc = self.client.get('/api/products/?ordering=-price')
        prices = [Decimal(p['price']) for p in res_desc.data['results']]
        self.assertEqual(prices, sorted(prices, reverse=True))

        res_search = self.client.get('/api/products/?search=Oxford')
        self.assertGreaterEqual(res_search.data['count'], 1)

        res_nonsense = self.client.get('/api/products/?nonsense=xyz')
        self.assertEqual(res_nonsense.data['count'], 54)

    def test_cart_checkout_snapshot_and_cancel(self):
        tokens = self._login('Arjun')
        self._auth(tokens['access'])

        # Empty checkout -> 400
        empty_res = self.client.post('/api/orders/', {
            'payment_method': 'COD',
            'packaging': 'DISCREET',
            'address': {
                'full_name': 'Arjun M',
                'phone': '9999999999',
                'address': '10 MG Road',
                'city': 'Bengaluru',
                'state': 'Karnataka',
                'pincode': '560001',
            },
        }, format='json')
        self.assertEqual(empty_res.status_code, 400)

        # Add to cart
        add_res = self.client.post('/api/cart/add/', {'product': 1, 'quantity': 1}, format='json')
        self.assertEqual(add_res.status_code, 201)
        row_id = add_res.data['id']

        # PATCH sets quantity directly
        patch_res = self.client.patch(f'/api/cart/items/{row_id}/', {'quantity': 3}, format='json')
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data['quantity'], 3)

        # Checkout COD + DISCREET
        order_res = self.client.post('/api/orders/', {
            'payment_method': 'COD',
            'packaging': 'DISCREET',
            'address': {
                'full_name': 'Arjun M',
                'phone': '9999999999',
                'address': '10 MG Road',
                'city': 'Bengaluru',
                'state': 'Karnataka',
                'pincode': '560001',
            },
        }, format='json')
        self.assertEqual(order_res.status_code, 201)
        self.assertEqual(order_res.data['packaging'], 'DISCREET')
        self.assertFalse(order_res.data['is_paid'])
        order_id = order_res.data['id']

        # Cart is now empty
        cart_after = self.client.get('/api/cart/')
        self.assertEqual(cart_after.data['total_items'], 0)

        # Product price change doesn't alter saved order snapshot
        Product.objects.filter(id=1).update(price=Decimal('9999.00'))
        order_detail = self.client.get(f'/api/orders/{order_id}/')
        self.assertEqual(order_detail.data['items'][0]['price'], '1299.00')

        # Priya cannot view Arjun's order (404)
        priya_tokens = self._login('Priya')
        self._auth(priya_tokens['access'])
        self.assertEqual(self.client.get(f'/api/orders/{order_id}/').status_code, 404)

        # Arjun cancels placed order
        self._auth(tokens['access'])
        cancel_res = self.client.post(f'/api/orders/{order_id}/cancel/')
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.data['status'], 'cancelled')

    def test_seller_permissions_order_advancement_and_dashboard(self):
        # Customer Arjun gets 403 on seller endpoints & editing Priya's product
        arjun_tokens = self._login('Arjun')
        self._auth(arjun_tokens['access'])
        self.assertEqual(self.client.patch('/api/products/1/', {'price': '999.00'}, format='json').status_code, 403)
        self.assertEqual(self.client.get('/api/seller/products/').status_code, 403)
        self.assertEqual(self.client.get('/api/seller/dashboard/').status_code, 403)

        # Arjun places a fresh COD order with 2 items so we can test full delivery sync
        self.client.post('/api/cart/add/', {'product': 1, 'quantity': 1}, format='json')
        self.client.post('/api/cart/add/', {'product': 2, 'quantity': 1}, format='json')
        order_res = self.client.post('/api/orders/', {
            'payment_method': 'COD',
            'packaging': 'STANDARD',
            'address': {
                'full_name': 'Arjun M',
                'phone': '9999999999',
                'address': '10 MG Road',
                'city': 'Bengaluru',
                'state': 'Karnataka',
                'pincode': '560001',
            },
        }, format='json')
        order_id = order_res.data['id']
        item_ids = [item['id'] for item in order_res.data['items']]

        # Priya logs in
        priya_tokens = self._login('Priya')
        self._auth(priya_tokens['access'])

        # Seller products use image_url
        sp_res = self.client.get('/api/seller/products/')
        self.assertEqual(sp_res.status_code, 200)
        self.assertIn('image_url', sp_res.data['results'][0])

        # Advance item 1 -> shipped, item 2 still placed -> order remains placed
        self.client.patch(f'/api/seller/orders/{item_ids[0]}/', {}, format='json')
        order = Order.objects.get(pk=order_id)
        self.assertEqual(order.status, 'placed')

        # Advance item 2 -> shipped -> order becomes shipped
        self.client.patch(f'/api/seller/orders/{item_ids[1]}/', {}, format='json')
        order.refresh_from_db()
        self.assertEqual(order.status, 'shipped')

        # Advance both -> delivered -> order becomes delivered and COD is_paid=True
        self.client.patch(f'/api/seller/orders/{item_ids[0]}/', {}, format='json')
        order.refresh_from_db()
        self.assertEqual(order.status, 'shipped')
        self.assertFalse(order.is_paid)

        self.client.patch(f'/api/seller/orders/{item_ids[1]}/', {}, format='json')
        order.refresh_from_db()
        self.assertEqual(order.status, 'delivered')
        self.assertTrue(order.is_paid)

        # Dashboard returns 7-day chart & status breakdown
        dash_res = self.client.get('/api/seller/dashboard/')
        self.assertEqual(dash_res.status_code, 200)
        self.assertEqual(len(dash_res.data['last_7_days']), 7)
        self.assertIn('cards', dash_res.data)
        self.assertIn('items_by_status', dash_res.data)

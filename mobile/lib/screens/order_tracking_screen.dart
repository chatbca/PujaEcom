import 'dart:convert';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class OrderTrackingScreen extends StatefulWidget {
  const OrderTrackingScreen({super.key});

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  final ApiService _api = ApiService();
  List<Order> _orders = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchMyOrders();
  }

  Future<void> _fetchMyOrders() async {
    setState(() => _isLoading = true);
    try {
      final response = await _api.get('/orders/my-orders');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        // API returns { status, data: { orders: [...] } }
        final List? list = (data['data'] is Map ? data['data']['orders'] : null)
            ?? (data['orders'] as List?);
        if (list != null) {
          setState(() {
            _orders = list.map((o) => Order.fromJson(o as Map<String, dynamic>)).toList();
          });
        }
      } else {
        debugPrint('Order API returned ${response.statusCode}: ${response.body}');
      }
    } catch (e) {
      debugPrint('Error loading user orders: $e');
    }
    setState(() => _isLoading = false);
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;

    return Scaffold(
      appBar: AppBar(
        title: const Text('My Devotional Orders'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
          : _orders.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.history_outlined, size: 60, color: AppColors.outline),
                      const SizedBox(height: 16),
                      Text('No previous orders found.', style: textTheme.bodyLarge),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _orders.length,
                  itemBuilder: (context, index) {
                    final order = _orders[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(vertical: 8),
                      child: ExpansionTile(
                        title: Text('Order: #${order.id.substring(0, 8)}', style: const TextStyle(fontWeight: FontWeight.bold)),
                        subtitle: Text(
                          'Total: ₹${order.totalAmount.toStringAsFixed(2)} • Status: ${order.status}',
                          style: const TextStyle(color: AppColors.royalMaroon, fontSize: 13),
                        ),
                        children: [
                          Padding(
                            padding: const EdgeInsets.all(16.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                const Text('ITEMS IN ORDER', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.outline)),
                                const SizedBox(height: 8),
                                ...order.items.map((item) {
                                  final String name = item.product?.name ?? item.pujaBucket?.name ?? 'Sacred Offering';
                                  return Padding(
                                    padding: const EdgeInsets.symmetric(vertical: 4),
                                    child: Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text('$name x ${item.quantity}', style: const TextStyle(fontSize: 13)),
                                        Text('₹${(item.price * item.quantity).toStringAsFixed(2)}', style: const TextStyle(fontSize: 13)),
                                      ],
                                    ),
                                  );
                                }),
                                const SizedBox(height: 16),
                                const Divider(),
                                const SizedBox(height: 16),
                                const Text('TRACKING STATUS', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.outline)),
                                const SizedBox(height: 16),
                                _buildStatusTimeline(order.status),
                                if (order.deliveryPartner != null && order.deliveryPartner!.isNotEmpty &&
                                    order.trackingNumber != null && order.trackingNumber!.isNotEmpty) ...[
                                  const SizedBox(height: 16),
                                  Container(
                                    padding: const EdgeInsets.all(12),
                                    decoration: BoxDecoration(
                                      color: AppColors.ivoryBackground,
                                      borderRadius: BorderRadius.circular(8),
                                      border: Border.all(color: AppColors.primaryGold.withValues(alpha: 0.2)),
                                    ),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          children: [
                                            const Icon(Icons.local_shipping, size: 16, color: AppColors.deepGold),
                                            const SizedBox(width: 8),
                                            Text(
                                              'Courier: ${order.deliveryPartner}',
                                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 4),
                                        Text(
                                          'Tracking Number: ${order.trackingNumber}',
                                          style: const TextStyle(color: AppColors.outline, fontSize: 12),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
    );
  }

  Widget _buildStatusTimeline(String activeStatus) {
    final statusList = ['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED'];
    final activeIndex = statusList.indexOf(activeStatus.toUpperCase());
    
    return Column(
      children: List.generate(statusList.length, (index) {
        final status = statusList[index];
        final isCompleted = index <= activeIndex;
        final isLast = index == statusList.length - 1;
        
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Column(
              children: [
                Container(
                  width: 20,
                  height: 20,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isCompleted ? AppColors.primaryGold : Colors.white,
                    border: Border.all(
                      color: isCompleted ? AppColors.primaryGold : AppColors.outlineVariant,
                      width: 2,
                    ),
                  ),
                  child: isCompleted
                      ? const Icon(Icons.check, size: 12, color: Colors.white)
                      : null,
                ),
                if (!isLast)
                  Container(
                    width: 2,
                    height: 40,
                    color: isCompleted ? AppColors.primaryGold : AppColors.outlineVariant,
                  ),
              ],
            ),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  status,
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: isCompleted ? AppColors.royalMaroon : AppColors.outline,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  isCompleted 
                      ? 'Process step completed.' 
                      : 'Pending logistics updates.',
                  style: const TextStyle(fontSize: 11, color: AppColors.outline),
                ),
              ],
            ),
          ],
        );
      }),
    );
  }
}

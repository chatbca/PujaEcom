import 'dart:convert';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../services/location/location_service.dart';
import '../theme/app_theme.dart';

class AddressScreen extends StatefulWidget {
  final bool selectMode;

  const AddressScreen({super.key, this.selectMode = false});

  @override
  State<AddressScreen> createState() => _AddressScreenState();
}

class _AddressScreenState extends State<AddressScreen> {
  final ApiService _api = ApiService();
  List<Address> _addresses = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchAddresses();
  }

  Future<void> _fetchAddresses() async {
    setState(() => _isLoading = true);
    try {
      final response = await _api.get('/addresses');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final list = (data['data'] is Map ? data['data']['addresses'] as List? : null)
            ?? data['addresses'] as List?
            ?? [];
        if (mounted) {
          setState(() {
            _addresses = list.map((a) => Address.fromJson(a)).toList();
          });
        }
      }
    } catch (e) {
      debugPrint('Error loading addresses: $e');
    }
    if (mounted) {
      setState(() => _isLoading = false);
    }
  }

  void _addAddress() {
    showModalBottomSheet<Address?>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => const AddressFormSheet(),
    ).then((val) {
      if (val != null) {
        _fetchAddresses();
        if (widget.selectMode && mounted) {
          Navigator.pop(context, val);
        }
      }
    });
  }

  void _editAddress(Address addr) {
    showModalBottomSheet<Address?>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => AddressFormSheet(initialAddress: addr),
    ).then((val) {
      if (val != null) {
        _fetchAddresses();
      }
    });
  }

  void _deleteAddress(Address addr) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Address'),
        content: Text('Remove "${addr.streetAddress}, ${addr.city}"?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('CANCEL'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () => Navigator.pop(context, true),
            child: const Text('DELETE'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      try {
        final res = await _api.delete('/addresses/${addr.id}');
        if (res.statusCode == 200 || res.statusCode == 204) {
          _fetchAddresses();
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Address removed.')),
            );
          }
        }
      } catch (e) {
        debugPrint('Delete address error: $e');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.selectMode ? 'Select Shipping Address' : 'Shipping Addresses'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
          : _addresses.isEmpty
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24.0),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Icons.location_off_outlined, size: 64, color: AppColors.outline),
                        const SizedBox(height: 16),
                        Text('No Addresses Found', style: textTheme.headlineMedium),
                        const SizedBox(height: 8),
                        const Text(
                          'Add your delivery location to receive blessed offerings at your doorstep.',
                          textAlign: TextAlign.center,
                          style: TextStyle(color: AppColors.outline),
                        ),
                        const SizedBox(height: 24),
                        ElevatedButton.icon(
                          icon: const Icon(Icons.add_location_alt_outlined),
                          label: const Text('ADD NEW ADDRESS'),
                          onPressed: _addAddress,
                        ),
                      ],
                    ),
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _addresses.length,
                  itemBuilder: (context, index) {
                    final addr = _addresses[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(vertical: 8),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                        side: BorderSide(
                          color: addr.isDefault ? AppColors.primaryGold : AppColors.outlineVariant,
                          width: addr.isDefault ? 1.5 : 1.0,
                        ),
                      ),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(16),
                        onTap: () {
                          if (widget.selectMode) {
                            Navigator.pop(context, addr);
                          }
                        },
                        child: Padding(
                          padding: const EdgeInsets.all(16.0),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Row(
                                      children: [
                                        Text(
                                          addr.name,
                                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                                        ),
                                        if (addr.isDefault) ...[
                                          const SizedBox(width: 8),
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                            decoration: BoxDecoration(
                                              color: AppColors.primaryGold.withValues(alpha: 0.15),
                                              borderRadius: BorderRadius.circular(8),
                                            ),
                                            child: const Text(
                                              'DEFAULT',
                                              style: TextStyle(
                                                fontSize: 10,
                                                fontWeight: FontWeight.bold,
                                                color: AppColors.royalMaroon,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                  IconButton(
                                    icon: const Icon(Icons.edit_outlined, size: 20, color: AppColors.royalMaroon),
                                    tooltip: 'Edit Address',
                                    onPressed: () => _editAddress(addr),
                                  ),
                                  IconButton(
                                    icon: const Icon(Icons.delete_outline, size: 20, color: Colors.red),
                                    tooltip: 'Delete Address',
                                    onPressed: () => _deleteAddress(addr),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Text(
                                '${addr.streetAddress}, ${addr.city}, ${addr.state} - ${addr.postalCode}',
                                style: const TextStyle(color: AppColors.onSurface, fontSize: 14),
                              ),
                              const SizedBox(height: 6),
                              Row(
                                children: [
                                  const Icon(Icons.phone_outlined, size: 14, color: AppColors.outline),
                                  const SizedBox(width: 6),
                                  Text(
                                    addr.phone,
                                    style: const TextStyle(color: AppColors.outline, fontSize: 13),
                                  ),
                                ],
                              ),
                              if (widget.selectMode) ...[
                                const SizedBox(height: 12),
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: Text(
                                    'TAP TO DELIVER HERE →',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: AppColors.primaryGold,
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
      floatingActionButton: _addresses.isNotEmpty
          ? FloatingActionButton.extended(
              backgroundColor: AppColors.primaryGold,
              foregroundColor: Colors.white,
              onPressed: _addAddress,
              icon: const Icon(Icons.add),
              label: const Text('ADD ADDRESS'),
            )
          : null,
    );
  }
}

class AddressFormSheet extends StatefulWidget {
  final Address? initialAddress;

  const AddressFormSheet({super.key, this.initialAddress});

  @override
  State<AddressFormSheet> createState() => _AddressFormSheetState();
}

class _AddressFormSheetState extends State<AddressFormSheet> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _streetController = TextEditingController();
  final _cityController = TextEditingController();
  final _stateController = TextEditingController();
  final _zipController = TextEditingController();
  bool _isDefault = false;
  bool _isSubmitting = false;
  bool _isLocating = false;

  final LocationService _locationService = createLocationService();

  @override
  void initState() {
    super.initState();
    if (widget.initialAddress != null) {
      final addr = widget.initialAddress!;
      _nameController.text = addr.name;
      _phoneController.text = addr.phone;
      _streetController.text = addr.streetAddress;
      _cityController.text = addr.city;
      _stateController.text = addr.state;
      _zipController.text = addr.postalCode;
      _isDefault = addr.isDefault;
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _streetController.dispose();
    _cityController.dispose();
    _stateController.dispose();
    _zipController.dispose();
    super.dispose();
  }

  void _useLiveLocation() async {
    setState(() => _isLocating = true);

    try {
      final result = await _locationService.getCurrentLocationAndAddress();

      if (!mounted) return;

      if (result.success) {
        if (result.city != null && result.city!.isNotEmpty) {
          _cityController.text = result.city!;
        }
        if (result.state != null && result.state!.isNotEmpty) {
          _stateController.text = result.state!;
        }
        if (result.postalCode != null && result.postalCode!.isNotEmpty) {
          _zipController.text = result.postalCode!;
        }
        if (result.streetAddress != null && result.streetAddress!.isNotEmpty && _streetController.text.isEmpty) {
          _streetController.text = result.streetAddress!;
        }

        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              result.city != null && result.city!.isNotEmpty
                  ? '📍 Location detected: ${result.city}, ${result.state} (${result.postalCode})'
                  : '📍 Coordinates detected. Please check city and pin code.',
            ),
            backgroundColor: Colors.green,
          ),
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(result.errorMessage ?? 'Could not fetch live location. Please type address manually.'),
            backgroundColor: Colors.orange,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Live location error: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }

    if (mounted) {
      setState(() => _isLocating = false);
    }
  }

  void _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _isSubmitting = true);

    final payload = {
      'name': _nameController.text.trim(),
      'phone': _phoneController.text.trim(),
      'streetAddress': _streetController.text.trim(),
      'city': _cityController.text.trim(),
      'state': _stateController.text.trim(),
      'postalCode': _zipController.text.trim(),
      'isDefault': _isDefault,
    };

    try {
      if (widget.initialAddress != null) {
        // Update existing address
        final response = await ApiService().put('/addresses/${widget.initialAddress!.id}', payload);
        if (response.statusCode == 200) {
          final resJson = jsonDecode(response.body);
          final addrJson = (resJson['data'] is Map ? resJson['data']['address'] : null) ?? resJson['address'];
          final updatedAddr = addrJson != null ? Address.fromJson(addrJson) : widget.initialAddress!;
          if (mounted) Navigator.pop(context, updatedAddr);
        } else {
          final resJson = jsonDecode(response.body);
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(resJson['message'] ?? 'Failed to update address.'), backgroundColor: Colors.red),
            );
          }
        }
      } else {
        // Create new address
        final response = await ApiService().post('/addresses', payload);
        if (response.statusCode == 200 || response.statusCode == 201) {
          final resJson = jsonDecode(response.body);
          final addrJson = (resJson['data'] is Map ? resJson['data']['address'] : null) ?? resJson['address'];
          final createdAddr = addrJson != null ? Address.fromJson(addrJson) : null;
          if (mounted) Navigator.pop(context, createdAddr);
        } else {
          final resJson = jsonDecode(response.body);
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(resJson['message'] ?? 'Failed to save address.'), backgroundColor: Colors.red),
            );
          }
        }
      }
    } catch (e) {
      debugPrint('Address submit error: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Submission error: $e'), backgroundColor: Colors.red),
        );
      }
    }

    if (mounted) {
      setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEditing = widget.initialAddress != null;

    return Padding(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom,
        left: 20,
        right: 20,
        top: 24,
      ),
      child: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    isEditing ? 'Edit Shipping Address' : 'Add Shipping Address',
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontSize: 20),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              // USE LIVE LOCATION BUTTON
              OutlinedButton.icon(
                onPressed: _isLocating ? null : _useLiveLocation,
                icon: _isLocating
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.primaryGold),
                      )
                    : const Icon(Icons.my_location, color: AppColors.royalMaroon, size: 20),
                label: Text(
                  _isLocating ? 'Detecting Location...' : '📍 Use Live Location (Autofill)',
                  style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.royalMaroon),
                ),
                style: OutlinedButton.styleFrom(
                  backgroundColor: AppColors.primaryGold.withValues(alpha: 0.08),
                  side: const BorderSide(color: AppColors.primaryGold, width: 1.5),
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),

              const SizedBox(height: 16),
              TextFormField(
                controller: _nameController,
                decoration: const InputDecoration(
                  labelText: 'RECIPIENT NAME',
                  prefixIcon: Icon(Icons.person_outline),
                ),
                validator: (val) => val == null || val.trim().isEmpty ? 'Please enter recipient name' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(
                  labelText: 'CONTACT NUMBER (10 DIGITS)',
                  prefixIcon: Icon(Icons.phone_outlined),
                ),
                validator: (val) => val == null || val.trim().length < 10 ? 'Enter valid 10-digit phone' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _streetController,
                decoration: const InputDecoration(
                  labelText: 'STREET / FLAT / TEMPLE LANE',
                  prefixIcon: Icon(Icons.home_outlined),
                ),
                validator: (val) => val == null || val.trim().isEmpty ? 'Please enter street address' : null,
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _cityController,
                      decoration: const InputDecoration(
                        labelText: 'CITY',
                        prefixIcon: Icon(Icons.location_city_outlined),
                      ),
                      validator: (val) => val == null || val.trim().isEmpty ? 'Required' : null,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextFormField(
                      controller: _stateController,
                      decoration: const InputDecoration(
                        labelText: 'STATE',
                        prefixIcon: Icon(Icons.map_outlined),
                      ),
                      validator: (val) => val == null || val.trim().isEmpty ? 'Required' : null,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _zipController,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: 'POSTAL CODE / PINCODE',
                  prefixIcon: Icon(Icons.pin_drop_outlined),
                ),
                validator: (val) => val == null || val.trim().length < 6 ? 'Enter valid 6-digit PIN' : null,
              ),
              const SizedBox(height: 12),
              SwitchListTile(
                title: const Text('Set as Default Address', style: TextStyle(fontSize: 14)),
                activeThumbColor: AppColors.primaryGold,
                value: _isDefault,
                onChanged: (val) => setState(() => _isDefault = val),
              ),
              const SizedBox(height: 20),
              _isSubmitting
                  ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
                  : ElevatedButton(
                      onPressed: _submit,
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size.fromHeight(50),
                        backgroundColor: AppColors.primaryGold,
                        foregroundColor: Colors.white,
                      ),
                      child: Text(isEditing ? 'UPDATE ADDRESS' : 'SAVE & USE ADDRESS'),
                    ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}

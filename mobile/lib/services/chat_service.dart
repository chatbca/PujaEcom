import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api_service.dart';

class ChatMessageModel {
  final String id;
  final String conversationId;
  final String senderType; // 'USER', 'ADMIN', 'SYSTEM'
  final String content;
  final bool isRead;
  final DateTime createdAt;
  final String? senderName;

  ChatMessageModel({
    required this.id,
    required this.conversationId,
    required this.senderType,
    required this.content,
    required this.isRead,
    required this.createdAt,
    this.senderName,
  });

  bool get isUser => senderType == 'USER';
  bool get isAdmin => senderType == 'ADMIN';
  bool get isSystem => senderType == 'SYSTEM';

  factory ChatMessageModel.fromJson(Map<String, dynamic> json) {
    String? name;
    if (json['sender'] is Map) {
      name = json['sender']['name'] as String?;
    }

    return ChatMessageModel(
      id: json['id']?.toString() ?? '',
      conversationId: json['conversationId']?.toString() ?? '',
      senderType: json['senderType']?.toString() ?? 'USER',
      content: json['content']?.toString() ?? '',
      isRead: json['isRead'] == true,
      createdAt: json['createdAt'] != null
          ? DateTime.tryParse(json['createdAt'].toString()) ?? DateTime.now()
          : DateTime.now(),
      senderName: name,
    );
  }
}

class ChatConversationModel {
  final String id;
  final String status;
  final int unreadByUser;
  final int unreadByAdmin;
  final List<ChatMessageModel> messages;

  ChatConversationModel({
    required this.id,
    required this.status,
    required this.unreadByUser,
    required this.unreadByAdmin,
    required this.messages,
  });

  factory ChatConversationModel.fromJson(Map<String, dynamic> json) {
    final rawMessages = json['messages'] as List? ?? [];
    final parsedMessages = rawMessages
        .map((m) => ChatMessageModel.fromJson(m as Map<String, dynamic>))
        .toList();

    return ChatConversationModel(
      id: json['id']?.toString() ?? '',
      status: json['status']?.toString() ?? 'ACTIVE',
      unreadByUser: json['unreadByUser'] is int ? json['unreadByUser'] : 0,
      unreadByAdmin: json['unreadByAdmin'] is int ? json['unreadByAdmin'] : 0,
      messages: parsedMessages,
    );
  }
}

class ChatService {
  static final ChatService _instance = ChatService._internal();
  factory ChatService() => _instance;
  ChatService._internal();

  final ApiService _api = ApiService();
  String? _guestId;

  Future<String> getOrCreateGuestId() async {
    if (_guestId != null && _guestId!.isNotEmpty) {
      return _guestId!;
    }
    final prefs = await SharedPreferences.getInstance();
    String? storedId = prefs.getString('chat_guest_id');
    if (storedId == null || storedId.isEmpty) {
      final random = Random();
      storedId = 'guest_${DateTime.now().millisecondsSinceEpoch}_${random.nextInt(900000) + 100000}';
      await prefs.setString('chat_guest_id', storedId);
    }
    _guestId = storedId;
    return _guestId!;
  }

  Future<ChatConversationModel?> getOrCreateConversation() async {
    try {
      final guestId = await getOrCreateGuestId();
      final response = await _api.get('/chat/user-conversation?guestId=$guestId');
      if (response.statusCode == 200) {
        final body = jsonDecode(response.body);
        if (body['data'] != null && body['data']['conversation'] != null) {
          return ChatConversationModel.fromJson(
            body['data']['conversation'] as Map<String, dynamic>,
          );
        }
      }
    } catch (e) {
      debugPrint('ChatService getOrCreateConversation error: $e');
    }
    return null;
  }

  Future<List<ChatMessageModel>> fetchMessages(String conversationId) async {
    try {
      final response = await _api.get('/chat/conversations/$conversationId/messages');
      if (response.statusCode == 200) {
        final body = jsonDecode(response.body);
        if (body['data'] != null && body['data']['messages'] is List) {
          final list = body['data']['messages'] as List;
          return list
              .map((m) => ChatMessageModel.fromJson(m as Map<String, dynamic>))
              .toList();
        }
      }
    } catch (e) {
      debugPrint('ChatService fetchMessages error: $e');
    }
    return [];
  }

  Future<ChatMessageModel?> sendMessage({
    required String conversationId,
    required String content,
  }) async {
    try {
      final guestId = await getOrCreateGuestId();
      final response = await _api.post('/chat/send', {
        'conversationId': conversationId,
        'content': content,
        'senderType': 'USER',
        'guestId': guestId,
      });

      if (response.statusCode == 200 || response.statusCode == 201) {
        final body = jsonDecode(response.body);
        if (body['data'] != null && body['data']['message'] != null) {
          return ChatMessageModel.fromJson(
            body['data']['message'] as Map<String, dynamic>,
          );
        }
      }
    } catch (e) {
      debugPrint('ChatService sendMessage error: $e');
    }
    return null;
  }

  Future<void> markAsRead(String conversationId) async {
    try {
      await _api.patch('/chat/conversations/$conversationId/read', {
        'reader': 'USER',
      });
    } catch (e) {
      debugPrint('ChatService markAsRead error: $e');
    }
  }
}

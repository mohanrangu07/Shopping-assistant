from flask import Blueprint, request, jsonify, session
from src.models.user import db, User, ShoppingList, ListItem
import openai
import os

shopping_bp = Blueprint('shopping', __name__)

def get_ai_suggestions(user_query):
    """
    Use OpenAI to generate shopping suggestions based on user query
    """
    try:
        client = openai.OpenAI()
        
        prompt = f"""
        You are a helpful shopping assistant. A user has requested: "{user_query}"
        
        Please provide a list of items they might need to fulfill this request. For each item, provide:
        1. Item name
        2. Brief description of what it is and why it's needed
        3. Estimated price range (in USD)
        
        Format your response as a JSON array with objects containing: item_name, description, estimated_price
        
        Provide 5-10 relevant items. Be practical and helpful.
        """
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful shopping assistant that provides practical item suggestions."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7
        )
        
        # Parse the response
        import json
        suggestions_text = response.choices[0].message.content
        
        # Try to extract JSON from the response
        try:
            # Find JSON array in the response
            start_idx = suggestions_text.find('[')
            end_idx = suggestions_text.rfind(']') + 1
            if start_idx != -1 and end_idx != -1:
                json_str = suggestions_text[start_idx:end_idx]
                suggestions = json.loads(json_str)
                return suggestions
            else:
                # Fallback: create a simple response
                return [
                    {
                        "item_name": "Basic starter kit",
                        "description": "Essential items to get started with your request",
                        "estimated_price": 50.0
                    }
                ]
        except json.JSONDecodeError:
            # Fallback response
            return [
                {
                    "item_name": "Basic starter kit",
                    "description": "Essential items to get started with your request",
                    "estimated_price": 50.0
                }
            ]
            
    except Exception as e:
        print(f"Error getting AI suggestions: {e}")
        # Fallback response
        return [
            {
                "item_name": "Basic starter kit",
                "description": "Essential items to get started with your request",
                "estimated_price": 50.0
            }
        ]

@shopping_bp.route('/create-list', methods=['POST'])
def create_shopping_list():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Not authenticated'}), 401

        data = request.get_json()
        user_query = data.get('query')
        list_name = data.get('list_name', f"Shopping List for: {user_query[:50]}")

        if not user_query:
            return jsonify({'error': 'Query is required'}), 400

        # Create shopping list
        shopping_list = ShoppingList(user_id=user_id, list_name=list_name)
        db.session.add(shopping_list)
        db.session.flush()  # Get the ID

        # Get AI suggestions
        suggestions = get_ai_suggestions(user_query)

        # Add suggested items to the list
        for suggestion in suggestions:
            item = ListItem(
                list_id=shopping_list.id,
                item_name=suggestion.get('item_name', 'Unknown Item'),
                description=suggestion.get('description', 'No description available'),
                status='suggested',
                price=suggestion.get('estimated_price', 0.0)
            )
            db.session.add(item)

        db.session.commit()

        return jsonify({
            'message': 'Shopping list created successfully',
            'shopping_list': shopping_list.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@shopping_bp.route('/lists', methods=['GET'])
def get_shopping_lists():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Not authenticated'}), 401

        lists = ShoppingList.query.filter_by(user_id=user_id).all()
        return jsonify({
            'shopping_lists': [shopping_list.to_dict() for shopping_list in lists]
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@shopping_bp.route('/lists/<int:list_id>', methods=['GET'])
def get_shopping_list(list_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Not authenticated'}), 401

        shopping_list = ShoppingList.query.filter_by(id=list_id, user_id=user_id).first()
        if not shopping_list:
            return jsonify({'error': 'Shopping list not found'}), 404

        return jsonify({'shopping_list': shopping_list.to_dict()}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@shopping_bp.route('/items/<int:item_id>/status', methods=['PUT'])
def update_item_status(item_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Not authenticated'}), 401

        data = request.get_json()
        new_status = data.get('status')

        if new_status not in ['suggested', 'added', 'deleted']:
            return jsonify({'error': 'Invalid status'}), 400

        # Find the item and verify ownership
        item = ListItem.query.join(ShoppingList).filter(
            ListItem.id == item_id,
            ShoppingList.user_id == user_id
        ).first()

        if not item:
            return jsonify({'error': 'Item not found'}), 404

        item.status = new_status
        db.session.commit()

        return jsonify({
            'message': 'Item status updated successfully',
            'item': item.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@shopping_bp.route('/lists/<int:list_id>/summary', methods=['GET'])
def get_list_summary(list_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Not authenticated'}), 401

        shopping_list = ShoppingList.query.filter_by(id=list_id, user_id=user_id).first()
        if not shopping_list:
            return jsonify({'error': 'Shopping list not found'}), 404

        # Get items that are added (not deleted)
        added_items = [item for item in shopping_list.items if item.status == 'added']
        total_price = sum(item.price or 0 for item in added_items)

        return jsonify({
            'list_name': shopping_list.list_name,
            'total_items': len(added_items),
            'total_price': total_price,
            'items': [item.to_dict() for item in added_items]
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


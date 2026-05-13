from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum
from transactions.models import Transaction
from transactions.serializers import TransactionSerializer
from budgets.models import Budget
import datetime

class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Calculate Income & Expenses
        transactions = Transaction.objects.filter(user=user)
        total_income = transactions.filter(type='INCOME').aggregate(Sum('amount'))['amount__sum'] or 0
        total_expense = transactions.filter(type='EXPENSE').aggregate(Sum('amount'))['amount__sum'] or 0
        current_balance = total_income - total_expense

        # Calculate Monthly Budget Usage
        current_month = datetime.datetime.now().month
        current_year = datetime.datetime.now().year
        
        budgets = Budget.objects.filter(user=user)
        budget_usage = []
        for budget in budgets:
            spent = transactions.filter(
                category=budget.category,
                type='EXPENSE',
                date__month=current_month,
                date__year=current_year
            ).aggregate(Sum('amount'))['amount__sum'] or 0
            
            budget_usage.append({
                'category_name': budget.category.name,
                'budget_amount': budget.amount,
                'spent': spent,
                'remaining': budget.amount - spent,
                'progress': round((spent / budget.amount) * 100, 2) if budget.amount > 0 else 0
            })
        # Chart Data: Monthly Income vs Expenses (Last 6 Months)
        expense_by_category = []
        categories = transactions.filter(type='EXPENSE').values('category__name').annotate(total=Sum('amount'))
        for item in categories:
            expense_by_category.append({
                'name': item['category__name'] or 'Uncategorized',
                'value': item['total']
            })

        # Recent Transactions
        recent_txs = transactions.order_by('-date', '-created_at')[:5]
        serializer = TransactionSerializer(recent_txs, many=True)

        return Response({
            'summary': {
                'total_income': total_income,
                'total_expense': total_expense,
                'current_balance': current_balance
            },
            'budget_usage': budget_usage,
            'expense_by_category': expense_by_category,
            'recent_transactions': serializer.data
        })

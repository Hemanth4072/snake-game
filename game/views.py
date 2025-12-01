from django.shortcuts import render
from django.http import JsonResponse
from .models import HighScore
import json

def index(request):
    return render(request, 'index.html')

def save_score(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        score = data.get('score')
        # For now, we are not handling user authentication
        HighScore.objects.create(score=score)
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error'}, status=400)

def high_scores(request):
    scores = HighScore.objects.order_by('-score')[:10]
    data = [{'score': s.score, 'user': s.user.username if s.user else 'Anonymous'} for s in scores]
    return JsonResponse(data, safe=False)
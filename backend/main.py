import sys
import os
import json
import ast
from itertools import combinations
import math

def get_ast_nodes(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
            tree = ast.parse(content)
            nodes = [type(node).__name__ for node in ast.walk(tree)]
            return nodes
    except Exception as e:
        # ✅ Proper error reporting
        sys.stdout.write(json.dumps({"error": str(e)}))
        sys.exit(1)

def calculate_jaccard_similarity(list1, list2):
    set1 = set(list1)
    set2 = set(list2)
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    return intersection / union if union > 0 else 0

def calculate_cosine_similarity(list1, list2):
    from collections import Counter
    c1 = Counter(list1)
    c2 = Counter(list2)
    terms = set(c1).union(c2)
    
    dot_product = sum(c1.get(t, 0) * c2.get(t, 0) for t in terms)
    mag1 = math.sqrt(sum(c1.get(t, 0)**2 for t in terms))
    mag2 = math.sqrt(sum(c2.get(t, 0)**2 for t in terms))
    
    if mag1 * mag2 == 0:
        return 0
    
    return dot_product / (mag1 * mag2)

def analyze_directory(directory_path):
    files = [f for f in os.listdir(directory_path) if f.endswith('.py')]
    file_paths = [os.path.join(directory_path, f) for f in files]
    
    # ✅ FIX: safer key mapping
    ast_representations = {
        os.path.basename(f): get_ast_nodes(f)
        for f in file_paths
    }
    
    results = []
    highest_sim = 0
    total_comparisons = 0
    sum_sim = 0
    
    risk_summary = {
        'highRiskPairs': 0,
        'mediumRiskPairs': 0,
        'lowRiskPairs': 0
    }
    
    for f1, f2 in combinations(files, 2):
        nodes1 = ast_representations[f1]
        nodes2 = ast_representations[f2]
        
        jaccard = calculate_jaccard_similarity(nodes1, nodes2)
        cosine = calculate_cosine_similarity(nodes1, nodes2)
        
        combined_score = (jaccard * 0.4) + (cosine * 0.6)
        percentage = combined_score * 100
        
        results.append({
            'file1': f1,
            'file2': f2,
            'similarityScore': round(percentage, 2),
            'metrics': {
                'jaccard': round(jaccard * 100, 2),
                'cosine': round(cosine * 100, 2)
            }
        })
        
        highest_sim = max(highest_sim, percentage)
        sum_sim += percentage
        total_comparisons += 1
        
        if percentage > 80:
            risk_summary['highRiskPairs'] += 1
        elif percentage > 50:
            risk_summary['mediumRiskPairs'] += 1
        else:
            risk_summary['lowRiskPairs'] += 1
    
    avg_sim = sum_sim / total_comparisons if total_comparisons > 0 else 0
    
    return {
        'status': 'success',
        'results': results,
        'statistics': {
            'highestSimilarity': round(highest_sim, 2),
            'averageSimilarity': round(avg_sim, 2),
            'totalComparisons': total_comparisons
        },
        'riskSummary': risk_summary
    }

if __name__ == '__main__':
    try:
        if len(sys.argv) < 2:
            sys.stdout.write(json.dumps({'error': 'Directory path required'}))
            sys.exit(1)
        
        directory = sys.argv[1]
        
        if not os.path.exists(directory):
            sys.stdout.write(json.dumps({'error': f"Directory {directory} not found"}))
            sys.exit(1)
        
        output = analyze_directory(directory)
        
        # ✅ FIX: clean JSON output
        sys.stdout.write(json.dumps(output))
        sys.stdout.flush()

    except Exception as e:
        sys.stdout.write(json.dumps({"error": str(e)}))
        sys.exit(1)
"""
Essay Evaluator using SBERT (Sentence-BERT)
Semantic similarity and keyword analysis
"""

import sys
import json
import re
from collections import Counter

try:
    from sentence_transformers import SentenceTransformer
    import numpy as np
    SBERT_AVAILABLE = True
except ImportError:
    SBERT_AVAILABLE = False

class EssayEvaluator:
    def __init__(self):
        if SBERT_AVAILABLE:
            try:
                self.model = SentenceTransformer('all-MiniLM-L6-v2')
            except:
                self.model = None
        else:
            self.model = None
    
    def calculate_semantic_similarity(self, text1, text2):
        """Calculate semantic similarity using SBERT"""
        if self.model is not None:
            try:
                embeddings = self.model.encode([text1, text2])
                similarity = np.dot(embeddings[0], embeddings[1]) / (
                    np.linalg.norm(embeddings[0]) * np.linalg.norm(embeddings[1])
                )
                return float(similarity)
            except:
                return self.jaccard_similarity(text1, text2)
        else:
            return self.jaccard_similarity(text1, text2)
    
    def jaccard_similarity(self, text1, text2):
        """Fallback: Jaccard similarity"""
        words1 = set(re.findall(r'\b\w+\b', text1.lower()))
        words2 = set(re.findall(r'\b\w+\b', text2.lower()))
        
        if not words1 or not words2:
            return 0.0
        
        intersection = words1.intersection(words2)
        union = words1.union(words2)
        
        return len(intersection) / len(union)
    
    def evaluate_keywords(self, essay, keywords):
        """Evaluate keyword coverage"""
        if not keywords:
            return 0.0
        
        essay_lower = essay.lower()
        found_keywords = [kw for kw in keywords if kw.lower() in essay_lower]
        
        return len(found_keywords) / len(keywords)
    
    def count_words(self, text):
        """Count words in text"""
        words = re.findall(r'\b\w+\b', text)
        return len(words)
    
    def evaluate_essay(self, essay, question):
        """
        Evaluate essay using SBERT and keyword analysis
        
        Args:
            essay: Student's essay text
            question: Question object with rubric, keywords, maxWords, points
        
        Returns:
            Dictionary with score, feedback, and evaluation details
        """
        max_points = question.get('points', 10)
        question_text = question.get('question', '')
        keywords = question.get('keywords', [])
        max_words = question.get('maxWords', 500)
        rubric = question.get('rubric', '')
        
        feedback = []
        
        # 1. Semantic Similarity with Question
        similarity = self.calculate_semantic_similarity(essay, question_text)
        feedback.append(f"Relevance to question: {similarity * 100:.1f}%")
        
        # 2. Keyword Coverage
        keyword_score = self.evaluate_keywords(essay, keywords)
        if keywords:
            feedback.append(f"Keyword coverage: {keyword_score * 100:.1f}% ({int(keyword_score * len(keywords))}/{len(keywords)} keywords)")
        
        # 3. Word Count Check
        word_count = self.count_words(essay)
        length_score = 1.0
        
        if max_words:
            if word_count > max_words:
                length_score = 0.8
                feedback.append(f"⚠ Exceeded word limit ({word_count}/{max_words})")
            elif word_count < max_words * 0.5:
                length_score = 0.7
                feedback.append(f"⚠ Essay too short ({word_count}/{max_words})")
            else:
                feedback.append(f"✓ Word count: {word_count}/{max_words}")
        else:
            feedback.append(f"Word count: {word_count}")
        
        # 4. Calculate Final Score
        # Weighted combination: 40% similarity, 40% keywords, 20% length
        final_score = (
            similarity * 0.4 +
            keyword_score * 0.4 +
            length_score * 0.2
        )
        
        points = max_points * final_score
        
        # 5. Additional Feedback
        if similarity < 0.3:
            feedback.append("⚠ Essay may not be relevant to the question")
        elif similarity > 0.7:
            feedback.append("✓ Essay is highly relevant to the question")
        
        if keyword_score < 0.5 and keywords:
            feedback.append("⚠ Missing important keywords")
        elif keyword_score > 0.8 and keywords:
            feedback.append("✓ Good coverage of key concepts")
        
        return {
            'score': float(points),
            'maxScore': float(max_points),
            'feedback': '\n'.join(feedback),
            'evaluationMethod': 'sbert' if self.model else 'jaccard',
            'metrics': {
                'semanticSimilarity': float(similarity),
                'keywordCoverage': float(keyword_score),
                'wordCount': word_count,
                'lengthScore': float(length_score)
            }
        }

def main():
    """Main function to handle JSON input/output"""
    try:
        # Read input from stdin
        input_data = json.loads(sys.stdin.read())
        
        essay = input_data.get('essay', '')
        question = input_data.get('question', {})
        
        # Create evaluator and evaluate
        evaluator = EssayEvaluator()
        result = evaluator.evaluate_essay(essay, question)
        
        # Output result as JSON
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'score': 0,
            'maxScore': question.get('points', 10) if 'question' in locals() else 10,
            'feedback': f'Error during evaluation: {str(e)}',
            'evaluationMethod': 'error',
            'error': str(e)
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == '__main__':
    main()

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

try:
    from transformers import T5Tokenizer, T5ForConditionalGeneration
    T5_AVAILABLE = True
except ImportError:
    T5_AVAILABLE = False

class EssayEvaluator:
    def __init__(self):
        # Initialize SBERT
        if SBERT_AVAILABLE:
            try:
                self.model = SentenceTransformer('all-MiniLM-L6-v2')
            except:
                self.model = None
        else:
            self.model = None
        
        # Initialize T5
        if T5_AVAILABLE:
            try:
                self.t5_tokenizer = T5Tokenizer.from_pretrained('t5-small')
                self.t5_model = T5ForConditionalGeneration.from_pretrained('t5-small')
            except:
                self.t5_tokenizer = None
                self.t5_model = None
        else:
            self.t5_tokenizer = None
            self.t5_model = None
    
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
    
    def evaluate_with_t5(self, essay, question_text):
        """
        Use T5 to evaluate essay quality
        T5 can assess coherence, grammar, and relevance
        """
        if self.t5_model is None or self.t5_tokenizer is None:
            return None
        
        try:
            # Task 1: Summarize the essay
            summary_input = f"summarize: {essay}"
            summary_tokens = self.t5_tokenizer.encode(summary_input, return_tensors='pt', max_length=512, truncation=True)
            summary_ids = self.t5_model.generate(summary_tokens, max_length=100, num_beams=4, early_stopping=True)
            summary = self.t5_tokenizer.decode(summary_ids[0], skip_special_tokens=True)
            
            # Task 2: Check if essay answers the question
            qa_input = f"question: {question_text} context: {essay}"
            qa_tokens = self.t5_tokenizer.encode(qa_input, return_tensors='pt', max_length=512, truncation=True)
            qa_ids = self.t5_model.generate(qa_tokens, max_length=100, num_beams=4, early_stopping=True)
            answer = self.t5_tokenizer.decode(qa_ids[0], skip_special_tokens=True)
            
            # Task 3: Evaluate coherence (check if summary makes sense)
            coherence_score = self.calculate_coherence_score(summary, essay)
            
            return {
                'summary': summary,
                'generated_answer': answer,
                'coherence_score': coherence_score,
                't5_available': True
            }
        except Exception as e:
            return {
                'error': str(e),
                't5_available': False
            }
    
    def calculate_coherence_score(self, summary, original):
        """
        Calculate how coherent the essay is based on T5 summary
        If T5 can generate a good summary, the essay is coherent
        """
        if not summary or len(summary) < 10:
            return 0.3  # Poor coherence
        
        # Check if summary captures key points
        summary_words = set(re.findall(r'\b\w+\b', summary.lower()))
        original_words = set(re.findall(r'\b\w+\b', original.lower()))
        
        if len(original_words) == 0:
            return 0.0
        
        overlap = len(summary_words.intersection(original_words)) / len(original_words)
        
        # Good summary should have 20-40% word overlap
        if 0.2 <= overlap <= 0.4:
            return 0.9  # High coherence
        elif 0.1 <= overlap <= 0.5:
            return 0.7  # Medium coherence
        else:
            return 0.5  # Low coherence
    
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
        
        # 4. T5 Evaluation (Coherence and Quality)
        t5_result = self.evaluate_with_t5(essay, question_text)
        coherence_score = 0.8  # Default if T5 not available
        
        if t5_result and t5_result.get('t5_available'):
            coherence_score = t5_result.get('coherence_score', 0.8)
            feedback.append(f"✓ Essay coherence: {coherence_score * 100:.1f}% (T5)")
            if t5_result.get('summary'):
                feedback.append(f"AI Summary: {t5_result['summary'][:100]}...")
        
        # 5. Calculate Final Score
        # Weighted combination: 30% similarity, 30% keywords, 20% T5 coherence, 20% length
        final_score = (
            similarity * 0.3 +
            keyword_score * 0.3 +
            coherence_score * 0.2 +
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
        
        # Determine evaluation method
        if self.t5_model and self.model:
            eval_method = 'sbert+t5'
        elif self.model:
            eval_method = 'sbert'
        elif self.t5_model:
            eval_method = 't5'
        else:
            eval_method = 'jaccard'
        
        result = {
            'score': float(points),
            'maxScore': float(max_points),
            'feedback': '\n'.join(feedback),
            'evaluationMethod': eval_method,
            'metrics': {
                'semanticSimilarity': float(similarity),
                'keywordCoverage': float(keyword_score),
                'coherenceScore': float(coherence_score),
                'wordCount': word_count,
                'lengthScore': float(length_score)
            }
        }
        
        # Add T5-specific data if available
        if t5_result and t5_result.get('t5_available'):
            result['t5Data'] = {
                'summary': t5_result.get('summary', ''),
                'generatedAnswer': t5_result.get('generated_answer', ''),
                'coherenceScore': float(coherence_score)
            }
        
        return result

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

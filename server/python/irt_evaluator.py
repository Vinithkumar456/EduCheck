"""
Item Response Theory (IRT) Evaluator
Implements 3-Parameter Logistic Model (3PL) with Batch Estimation
"""

import sys
import json
import numpy as np
from scipy.optimize import minimize, differential_evolution

class IRTEvaluator:
    def __init__(self):
        self.max_iterations = 100
        self.tolerance = 0.001
        self.em_iterations = 20  # Reduced from 50 for faster convergence
        self.em_tolerance = 0.01  # Convergence threshold for EM
    
    def probability(self, ability, discrimination, difficulty, guessing=0.0):
        """
        Calculate probability of correct response using 3PL model
        P(θ) = c + (1 - c) / (1 + e^(-a(θ - b)))
        
        where:
        - θ (theta) = ability
        - a = discrimination
        - b = difficulty
        - c = guessing parameter (pseudo-chance level)
        """
        exponent = -discrimination * (ability - difficulty)
        return guessing + (1 - guessing) / (1 + np.exp(exponent))
    
    def log_likelihood(self, ability, responses, discriminations, difficulties, guessings):
        """Calculate log-likelihood for ability estimation (3PL)"""
        ll = 0
        for i, response in enumerate(responses):
            prob = self.probability(ability, discriminations[i], difficulties[i], guessings[i])
            if response == 1:
                ll += np.log(prob + 1e-10)
            else:
                ll += np.log(1 - prob + 1e-10)
        return -ll  # Negative for minimization
    
    def estimate_ability(self, responses, discriminations, difficulties, guessings):
        """
        Estimate student ability using Maximum Likelihood Estimation (3PL)
        Returns ability estimate (theta)
        """
        # Handle perfect scores (all correct or all wrong)
        correct_count = np.sum(responses == 1)
        total_count = len(responses)
        
        if correct_count == total_count:
            # All correct - high ability
            return 3.0
        if correct_count == 0:
            # All wrong - low ability
            return -3.0
        
        # Initial guess
        initial_ability = 0.0
        
        # Optimize using scipy with bounds
        result = minimize(
            self.log_likelihood,
            initial_ability,
            args=(responses, discriminations, difficulties, guessings),
            method='L-BFGS-B',  # Use bounded method
            bounds=[(-4.0, 4.0)],  # Constrain ability to reasonable range
            options={'maxiter': self.max_iterations}
        )
        
        # Final bounds check
        ability = np.clip(result.x[0], -3.0, 3.0)
        return ability
    
    def information(self, ability, discrimination, difficulty, guessing=0.0):
        """Calculate Fisher information for 3PL"""
        prob = self.probability(ability, discrimination, difficulty, guessing)
        q = 1 - prob
        p_star = (prob - guessing) / (1 - guessing)
        
        return (discrimination ** 2 * q * p_star ** 2) / (prob * (1 - guessing) ** 2)
    
    def batch_estimate_parameters(self, response_matrix):
        """
        Batch estimation of item parameters using EM algorithm
        
        Args:
            response_matrix: 2D array (students x items)
        
        Returns:
            Dictionary with estimated parameters for each item
        """
        n_students, n_items = response_matrix.shape
        print(f"Starting batch IRT estimation: {n_students} students, {n_items} items", file=sys.stderr, flush=True)
        
        # Initialize parameters
        difficulties = np.zeros(n_items)
        discriminations = np.ones(n_items)
        guessings = np.full(n_items, 0.2)  # Start with 20% guessing
        abilities = np.zeros(n_students)
        
        prev_difficulties = difficulties.copy()
        
        # EM Algorithm
        for iteration in range(self.em_iterations):
            print(f"EM iteration {iteration + 1}/{self.em_iterations}", file=sys.stderr, flush=True)
            # E-step: Estimate abilities given item parameters
            for s in range(n_students):
                responses = response_matrix[s, :]
                valid_idx = ~np.isnan(responses)
                if np.any(valid_idx):
                    abilities[s] = self.estimate_ability(
                        responses[valid_idx],
                        discriminations[valid_idx],
                        difficulties[valid_idx],
                        guessings[valid_idx]
                    )
            
            # M-step: Estimate item parameters given abilities
            for i in range(n_items):
                responses = response_matrix[:, i]
                valid_idx = ~np.isnan(responses)
                
                if np.sum(valid_idx) < 5:  # Need at least 5 responses
                    continue
                
                valid_responses = responses[valid_idx]
                valid_abilities = abilities[valid_idx]
                
                # Estimate parameters for this item
                def item_likelihood(params):
                    a, b, c = params
                    c = np.clip(c, 0, 0.5)  # Constrain guessing to 0-50%
                    ll = 0
                    for j, resp in enumerate(valid_responses):
                        prob = self.probability(valid_abilities[j], a, b, c)
                        if resp == 1:
                            ll += np.log(prob + 1e-10)
                        else:
                            ll += np.log(1 - prob + 1e-10)
                    return -ll
                
                # Use differential evolution for robust optimization
                bounds = [(0.1, 3.0), (-3.0, 3.0), (0.0, 0.5)]
                result = differential_evolution(
                    item_likelihood,
                    bounds,
                    maxiter=30,  # Reduced from 50 for speed
                    seed=42,
                    workers=1,  # Single worker for stability
                    polish=False  # Skip final polish for speed
                )
                
                # Ensure parameters are within bounds
                discriminations[i] = np.clip(result.x[0], 0.1, 3.0)
                difficulties[i] = np.clip(result.x[1], -3.0, 3.0)
                guessings[i] = np.clip(result.x[2], 0.0, 0.5)
            
            # Check convergence
            if iteration > 0:
                diff_change = np.mean(np.abs(difficulties - prev_difficulties))
                if diff_change < self.em_tolerance:
                    print(f"EM converged at iteration {iteration + 1}", file=sys.stderr, flush=True)
                    break
            prev_difficulties = difficulties.copy()
        
        print(f"Batch IRT estimation completed", file=sys.stderr, flush=True)
        
        # Ensure all abilities are within bounds
        abilities = np.clip(abilities, -3.0, 3.0)
        
        return {
            'discriminations': discriminations.tolist(),
            'difficulties': difficulties.tolist(),
            'guessings': guessings.tolist(),
            'abilities': abilities.tolist()
        }
    
    def score_test(self, answers, questions):
        """
        Score MCQ test using IRT
        
        Args:
            answers: List of student answers
            questions: List of question objects with difficulty and discrimination
        
        Returns:
            Dictionary with ability, scored answers, total score, max score
        """
        # Extract responses (1 for correct, 0 for incorrect)
        responses = []
        discriminations = []
        difficulties = []
        guessings = []
        
        for i, answer in enumerate(answers):
            question = questions[i]
            if question['type'] == 'mcq':
                is_correct = 1 if answer.get('answer') == question.get('correctAnswer') else 0
                responses.append(is_correct)
                discriminations.append(question.get('discrimination', 1.0))
                difficulties.append(question.get('difficulty', 0.0))
                # Calculate guessing based on number of options (default 4 options = 0.25)
                num_options = len(question.get('options', [1,2,3,4]))
                guessing = question.get('guessing', 1.0 / num_options)
                guessings.append(guessing)
        
        if not responses:
            return {
                'ability': 0,
                'scoredAnswers': answers,
                'totalScore': 0,
                'maxScore': 0
            }
        
        # Estimate ability using 3PL
        ability = self.estimate_ability(
            np.array(responses),
            np.array(discriminations),
            np.array(difficulties),
            np.array(guessings)
        )
        
        # Score answers with IRT weighting
        scored_answers = []
        total_score = 0
        max_score = 0
        
        mcq_index = 0
        for i, answer in enumerate(answers):
            question = questions[i]
            
            if question['type'] == 'mcq':
                is_correct = responses[mcq_index]
                discrimination = discriminations[mcq_index]
                difficulty = difficulties[mcq_index]
                guessing = guessings[mcq_index]
                
                # Calculate information (weight) using 3PL
                info = self.information(ability, discrimination, difficulty, guessing)
                weight = info / 2  # Normalize
                
                points = question.get('points', 1)
                weighted_points = points * (1 + weight)
                
                scored_answer = {
                    'questionId': answer.get('questionId'),
                    'answer': answer.get('answer'),
                    'score': weighted_points if is_correct else 0,
                    'maxScore': weighted_points,
                    'evaluationMethod': 'irt',
                    'feedback': 'Correct!' if is_correct else 'Incorrect',
                    'timeTaken': answer.get('timeTaken')
                }
                
                scored_answers.append(scored_answer)
                total_score += scored_answer['score']
                max_score += scored_answer['maxScore']
                mcq_index += 1
            else:
                scored_answers.append(answer)
        
        return {
            'ability': float(ability),
            'scoredAnswers': scored_answers,
            'totalScore': float(total_score),
            'maxScore': float(max_score)
        }

def main():
    """Main function to handle JSON input/output"""
    try:
        # Read input from stdin
        input_data = json.loads(sys.stdin.read())
        
        mode = input_data.get('mode', 'score')  # 'score' or 'batch'
        
        evaluator = IRTEvaluator()
        
        if mode == 'batch':
            # Batch parameter estimation
            response_matrix = np.array(input_data.get('responseMatrix', []))
            result = evaluator.batch_estimate_parameters(response_matrix)
        else:
            # Individual scoring
            answers = input_data.get('answers', [])
            questions = input_data.get('questions', [])
            result = evaluator.score_test(answers, questions)
        
        # Output result as JSON
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'error': str(e),
            'ability': 0,
            'scoredAnswers': [],
            'totalScore': 0,
            'maxScore': 0
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == '__main__':
    main()

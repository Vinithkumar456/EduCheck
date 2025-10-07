"""
Code Evaluator using AST and Regex Analysis
"""

import sys
import json
import ast
import re

class CodeEvaluator:
    def __init__(self):
        self.structure_checks = {
            'has_function': 0.25,
            'has_loop': 0.25,
            'has_conditional': 0.25,
            'has_return': 0.25
        }
    
    def evaluate_with_ast(self, code, question):
        """Evaluate code using Abstract Syntax Tree analysis"""
        max_points = question.get('points', 10)
        feedback = []
        score = 0
        
        try:
            tree = ast.parse(code)
            
            # Check for function definitions
            has_function = any(isinstance(node, ast.FunctionDef) for node in ast.walk(tree))
            if has_function:
                score += self.structure_checks['has_function']
                feedback.append('✓ Function definition found')
            
            # Check for loops
            has_loop = any(isinstance(node, (ast.For, ast.While)) for node in ast.walk(tree))
            if has_loop:
                score += self.structure_checks['has_loop']
                feedback.append('✓ Loop structure found')
            
            # Check for conditionals
            has_conditional = any(isinstance(node, ast.If) for node in ast.walk(tree))
            if has_conditional:
                score += self.structure_checks['has_conditional']
                feedback.append('✓ Conditional logic found')
            
            # Check for return statements
            has_return = any(isinstance(node, ast.Return) for node in ast.walk(tree))
            if has_return:
                score += self.structure_checks['has_return']
                feedback.append('✓ Return statement found')
            
            points = max_points * score
            
            return {
                'score': float(points),
                'maxScore': float(max_points),
                'feedback': '\n'.join(feedback) if feedback else 'Code structure analyzed',
                'evaluationMethod': 'ast'
            }
            
        except SyntaxError as e:
            return {
                'score': 0,
                'maxScore': float(max_points),
                'feedback': f'Syntax Error: {str(e)}',
                'evaluationMethod': 'ast'
            }
    
    def evaluate_with_regex(self, code, question):
        """Evaluate code using regex pattern matching"""
        max_points = question.get('points', 10)
        feedback = []
        total_weight = 0
        
        patterns = [
            (r'\w+\s*=\s*\[.*\]', 'Array/List usage', 0.2),
            (r'\w+\s*=\s*\{.*\}', 'Dictionary usage', 0.2),
            (r'try\s*:|except\s*:', 'Error handling', 0.2),
            (r'class\s+\w+', 'Class definition', 0.2),
            (r'import\s+|from\s+\w+\s+import', 'Module imports', 0.2),
        ]
        
        for pattern, desc, weight in patterns:
            if re.search(pattern, code):
                total_weight += weight
                feedback.append(f'✓ {desc}')
        
        points = max_points * min(1.0, total_weight)
        
        return {
            'score': float(points),
            'maxScore': float(max_points),
            'feedback': '\n'.join(feedback) if feedback else 'Basic patterns checked',
            'evaluationMethod': 'regex'
        }

def main():
    """Main function to handle JSON input/output"""
    try:
        input_data = json.loads(sys.stdin.read())
        
        code = input_data.get('code', '')
        question = input_data.get('question', {})
        method = input_data.get('method', 'ast')
        
        evaluator = CodeEvaluator()
        
        if method == 'ast':
            result = evaluator.evaluate_with_ast(code, question)
        elif method == 'regex':
            result = evaluator.evaluate_with_regex(code, question)
        else:
            # Combined approach
            ast_result = evaluator.evaluate_with_ast(code, question)
            regex_result = evaluator.evaluate_with_regex(code, question)
            result = {
                'score': (ast_result['score'] + regex_result['score']) / 2,
                'maxScore': float(question.get('points', 10)),
                'feedback': ast_result['feedback'] + '\n' + regex_result['feedback'],
                'evaluationMethod': 'combined'
            }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'score': 0,
            'maxScore': 10,
            'feedback': f'Error: {str(e)}',
            'evaluationMethod': 'error',
            'error': str(e)
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == '__main__':
    main()

import * as math from 'mathjs';

export const formulaService = {
  // Safely evaluate a formula with given parameters
  evaluateFormula: (formula: string, parameters: Record<string, any>): number | null => {
    try {
      // Create a mathjs scope with only the allowed parameters
      const scope = { ...parameters };
      
      // Evaluate the formula safely
      const result = math.evaluate(formula, scope);
      
      // Ensure the result is a number
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        return result;
      }
      
      return null;
    } catch (error) {
      console.error('Error evaluating formula:', error);
      return null;
    }
  },

  // Validate if a formula is safe to use
  validateFormula: (formula: string): boolean => {
    try {
      // Basic validation - check if the formula contains only allowed characters
      const allowedChars = /^[a-zA-Z0-9\s\+\-\*\/\(\)\.\^]+$/;
      if (!allowedChars.test(formula)) {
        return false;
      }
      
      // Try to parse the formula without executing it
      math.parse(formula);
      return true;
    } catch (error) {
      return false;
    }
  },

  // Get a list of variables used in the formula
  getFormulaVariables: (formula: string): string[] => {
    try {
      const parsed = math.parse(formula);
      const variables: string[] = [];
      
      // Extract variable names from the parsed expression
      parsed.traverse((node: any) => {
        if (node.type === 'SymbolNode') {
          variables.push(node.name);
        }
      });
      
      return Array.from(new Set(variables)); // Remove duplicates
    } catch (error) {
      return [];
    }
  }
};

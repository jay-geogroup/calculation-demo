
const TESTS_STORAGE_KEY = 'test_calculation_tests';

export const storageService = {
  // Get all tests from localStorage
  getAllTests: (): any[] => {
    try {
      const testsJson = localStorage.getItem(TESTS_STORAGE_KEY);
      if (!testsJson) return [];
      
      const tests = JSON.parse(testsJson);
      return tests.map((test: any) => ({
        ...test,
        createdAt: new Date(test.createdAt)
      }));
    } catch (error) {
      console.error('Error loading tests from localStorage:', error);
      return [];
    }
  },

  // Save a test to localStorage
  saveTest: (test: any): void => {
    try {
      const tests = storageService.getAllTests();
      const existingIndex = tests.findIndex(t => t.id === test.id);
      
      if (existingIndex >= 0) {
        tests[existingIndex] = test;
      } else {
        tests.push(test);
      }
      
      localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(tests));
    } catch (error) {
      console.error('Error saving test to localStorage:', error);
    }
  },

  // Delete a test from localStorage
  deleteTest: (testId: string): void => {
    try {
      const tests = storageService.getAllTests();
      const filteredTests = tests.filter(t => t.id !== testId);
      localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(filteredTests));
    } catch (error) {
      console.error('Error deleting test from localStorage:', error);
    }
  },

  // Get a specific test by ID
  getTestById: (testId: string): any | null => {
    try {
      const tests = storageService.getAllTests();
      const test = tests.find(t => t.id === testId);
      return test || null;
    } catch (error) {
      console.error('Error getting test from localStorage:', error);
      return null;
    }
  },

  // Initialize with sample data if no tests exist
  initializeSampleData: (): void => {
    const tests = storageService.getAllTests();
    if (tests.length === 0) {
      const sampleTest: any = {
        id: 'sample-test-1',
        name: 'Sample Area Calculation',
        height: 10,
        width: 5,
        weight: 100,
        customParameters: [
          { name: 'multiplier', valueType: 'number' },
          { name: 'offset', valueType: 'number' }
        ],
        formula: 'height * width * multiplier + offset + weight',
        createdAt: new Date()
      };
      storageService.saveTest(sampleTest);
    }
  }
};

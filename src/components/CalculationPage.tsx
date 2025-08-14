import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Test, CustomParameter } from '../types';
import { storageService } from '../services/storageService';
import { formulaService } from '../services/formulaService';

const CalculationPage: React.FC = () => {
	const { testId } = useParams<{ testId: string }>();
	const navigate = useNavigate();
	const [test, setTest] = useState<Test | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const [height, setHeight] = useState<number>(0);
	const [width, setWidth] = useState<number>(0);
	const [weight, setWeight] = useState<number>(0);
	const [customValues, setCustomValues] = useState<Record<string, any>>({});

	const [result, setResult] = useState<number | null>(null);
	const [calculationError, setCalculationError] = useState<string | null>(null);

	useEffect(() => {
		if (testId) loadTest();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [testId]);

	const loadTest = () => {
		try {
			const foundTest = storageService.getTestById(testId!);
			if (foundTest) {
				setTest(foundTest);
				setHeight(foundTest.height);
				setWidth(foundTest.width);
				setWeight(foundTest.weight);

				const initialCustomValues: Record<string, any> = {};
				foundTest.customParameters.forEach((param: CustomParameter) => {
					if (param.valueType === 'number') initialCustomValues[param.name] = 0;
					if (param.valueType === 'string') initialCustomValues[param.name] = '';
					if (param.valueType === 'boolean') initialCustomValues[param.name] = false;
				});
				setCustomValues(initialCustomValues);
			} else {
				setError('Test not found');
			}
		} catch (err) {
			setError('Failed to load test');
		} finally {
			setLoading(false);
		}
	};

	const handleCustomValueChange = (paramName: string, value: any) => {
		setCustomValues((prev) => ({ ...prev, [paramName]: value }));
	};

	const allParameters = useMemo<Record<string, any>>(
		() => ({ height, width, weight, ...customValues }),
		[height, width, weight, customValues]
	);
	const formulaVariables = useMemo(() => (test ? formulaService.getFormulaVariables(test.formula) : []), [test]);
	const missingVariables = useMemo(
		() => formulaVariables.filter((v) => allParameters[v] === '' || allParameters[v] === null || allParameters[v] === undefined),
		[formulaVariables, allParameters]
	);

	const handleCalculate = () => {
		if (!test) return;
		const missing = missingVariables;
		if (missing.length > 0) {
			setCalculationError(`Missing values for: ${missing.join(', ')}`);
			setResult(null);
			return;
		}
		const calculatedResult = formulaService.evaluateFormula(test.formula, allParameters);
		if (calculatedResult !== null) {
			setResult(calculatedResult);
			setCalculationError(null);
		} else {
			setCalculationError('Failed to evaluate formula. Please check your input values.');
			setResult(null);
		}
	};

	const handleReset = () => {
		if (!test) return;
		setHeight(test.height);
		setWidth(test.width);
		setWeight(test.weight);
		const resetCustomValues: Record<string, any> = {};
		test.customParameters.forEach((param: CustomParameter) => {
			if (param.valueType === 'number') resetCustomValues[param.name] = 0;
			if (param.valueType === 'string') resetCustomValues[param.name] = '';
			if (param.valueType === 'boolean') resetCustomValues[param.name] = false;
		});
		setCustomValues(resetCustomValues);
		setResult(null);
		setCalculationError(null);
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
					<p className="text-gray-600">Loading test...</p>
				</div>
			</div>
		);
	}

	if (error || !test) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<p className="text-red-600 text-lg mb-4">{error || 'Test not found'}</p>
					<button onClick={() => navigate('/')} className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Back to Tests</button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50 py-8">
			<div className="max-w-6xl mx-auto px-4">
				<div className="flex items-center justify-between mb-6">
					<div>
						<h1 className="text-3xl font-bold text-gray-900">{test.name}</h1>
						<p className="text-gray-600 mt-1">Enter values, review formula, and calculate.</p>
					</div>
					<button onClick={() => navigate('/')} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">Back to Tests</button>
				</div>

				{/* Result card (shown when result or error) */}
				{(result !== null || calculationError) && (
					<div className="mb-6">
						<div className={`rounded-lg p-6 shadow ${calculationError ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
							<div className="flex items-center justify-between">
								<span className={`${calculationError ? 'text-red-800' : 'text-green-800'} font-medium`}>{calculationError ? 'Calculation Error' : 'Result'}</span>
								<span className={`${calculationError ? 'text-red-900' : 'text-green-900'} text-2xl font-bold`}>{calculationError ? '—' : result}</span>
							</div>
						</div>
					</div>
				)}

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Inputs */}
					<div className="lg:col-span-2 space-y-6">
						<div className="bg-white rounded-lg shadow p-6">
							<h3 className="text-lg font-semibold text-gray-900 mb-4">1) Fixed Parameters</h3>
							<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
								<div>
									<label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-1">Height</label>
									<input type="number" id="height" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.01" />
								</div>
								<div>
									<label htmlFor="width" className="block text-sm font-medium text-gray-700 mb-1">Width</label>
									<input type="number" id="width" value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.01" />
								</div>
								<div>
									<label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
									<input type="number" id="weight" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.01" />
								</div>
							</div>
						</div>

						{test.customParameters.length > 0 && (
							<div className="bg-white rounded-lg shadow p-6">
								<h3 className="text-lg font-semibold text-gray-900 mb-4">2) Custom Parameters</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{test.customParameters.map((param: CustomParameter) => (
										<div key={param.name}>
											<label htmlFor={param.name} className="block text-sm font-medium text-gray-700 mb-1">{param.name} ({param.valueType})</label>
											{param.valueType === 'number' && (
												<input type="number" id={param.name} value={customValues[param.name] || 0} onChange={(e) => handleCustomValueChange(param.name, Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" step="0.01" />
											)}
											{param.valueType === 'string' && (
												<input type="text" id={param.name} value={customValues[param.name] || ''} onChange={(e) => handleCustomValueChange(param.name, e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
											)}
											{param.valueType === 'boolean' && (
												<select id={param.name} value={customValues[param.name]?.toString() || 'false'} onChange={(e) => handleCustomValueChange(param.name, e.target.value === 'true')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
													<option value="false">False</option>
													<option value="true">True</option>
												</select>
											)}
										</div>
									))}
								</div>
							</div>
						)}

						<div className="flex gap-3">
							<button type="button" onClick={handleCalculate} className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">3) Calculate</button>
							<button type="button" onClick={handleReset} className="px-6 py-3 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">Reset</button>
						</div>
					</div>

					{/* Formula panel */}
					<aside>
						<div className="bg-white rounded-lg shadow p-6 space-y-4 sticky top-6">
							<h3 className="text-lg font-semibold text-gray-900">Formula</h3>
							<div className="p-3 rounded-md bg-blue-50 border border-blue-100 text-blue-900">
								<code className="text-sm break-words">{test.formula}</code>
							</div>
							<div>
								<p className="text-sm text-gray-700 mb-2 font-medium">Required variables</p>
								<div className="flex flex-wrap gap-2">
									{formulaVariables.map((v) => (
										<span key={v} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${missingVariables.includes(v) ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{v}{missingVariables.includes(v) ? ' (missing)' : ''}</span>
									))}
								</div>
							</div>
						</div>
					</aside>
				</div>
			</div>
		</div>
	);
};

export default CalculationPage;

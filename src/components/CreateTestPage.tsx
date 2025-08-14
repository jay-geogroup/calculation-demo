import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Test, CustomParameter } from '../types';
import { storageService } from '../services/storageService';
import { formulaService } from '../services/formulaService';

const CreateTestPage: React.FC = () => {
	const navigate = useNavigate();
	const [testName, setTestName] = useState('');
	const [height, setHeight] = useState<number>(0);
	const [width, setWidth] = useState<number>(0);
	const [weight, setWeight] = useState<number>(0);
	const [customParameters, setCustomParameters] = useState<CustomParameter[]>([]);
	const [formula, setFormula] = useState('');
	const [errors, setErrors] = useState<string[]>([]);

	const knownVariableNames = useMemo(() => {
		return ['height', 'width', 'weight', ...customParameters.map(p => p.name.trim()).filter(Boolean)];
	}, [customParameters]);

	const formulaVariables = useMemo(() => {
		return formula ? formulaService.getFormulaVariables(formula) : [];
	}, [formula]);

	const unknownVariables = useMemo(() => {
		return formulaVariables.filter(v => !knownVariableNames.includes(v));
	}, [formulaVariables, knownVariableNames]);

	const addCustomParameter = () => {
		setCustomParameters([
			...customParameters,
			{ name: '', valueType: 'number' as const }
		]);
	};

	const removeCustomParameter = (index: number) => {
		setCustomParameters(customParameters.filter((_, i) => i !== index));
	};

	const updateCustomParameter = (index: number, field: keyof CustomParameter, value: string | 'number' | 'string' | 'boolean') => {
		const updated = [...customParameters];
		updated[index] = { ...updated[index], [field]: value } as CustomParameter;
		setCustomParameters(updated);
	};

	const validateForm = (): boolean => {
		const newErrors: string[] = [];

		if (!testName.trim()) newErrors.push('Test name is required');
		if (height <= 0) newErrors.push('Height must be greater than 0');
		if (width <= 0) newErrors.push('Width must be greater than 0');
		if (weight <= 0) newErrors.push('Weight must be greater than 0');

		if (!formula.trim()) newErrors.push('Formula is required');
		else if (!formulaService.validateFormula(formula)) newErrors.push('Invalid formula format');

		const paramNames = customParameters.map(p => p.name.trim()).filter(name => name);
		const uniqueNames = new Set(paramNames);
		if (paramNames.length !== uniqueNames.size) newErrors.push('Custom parameter names must be unique');
		if (customParameters.some(p => !p.name.trim())) newErrors.push('All custom parameters must have names');

		if (unknownVariables.length > 0) newErrors.push(`Unknown variable(s) in formula: ${unknownVariables.join(', ')}`);

		setErrors(newErrors);
		return newErrors.length === 0;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!validateForm()) return;

		const newTest: Test = {
			id: Date.now().toString(),
			name: testName.trim(),
			height,
			width,
			weight,
			customParameters: customParameters.filter(p => p.name.trim()),
			formula: formula.trim(),
			createdAt: new Date()
		};

		storageService.saveTest(newTest);
		navigate('/');
	};

	return (
		<div className="min-h-screen bg-gray-50 py-8">
			<div className="max-w-6xl mx-auto px-4">
				<div className="mb-6">
					<h1 className="text-3xl font-bold text-gray-900">Create New Test</h1>
					<p className="text-gray-600 mt-1">Define inputs and a formula. We’ll validate variables and preview what’s needed.</p>
				</div>

				{errors.length > 0 && (
					<div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
						<ul className="list-disc list-inside text-red-800">
							{errors.map((error, index) => (
								<li key={index}>{error}</li>
							))}
						</ul>
					</div>
				)}

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Main form */}
					<div className="lg:col-span-2">
						<form onSubmit={handleSubmit} className="space-y-6">
							<div className="bg-white rounded-lg shadow p-6 space-y-6">
								{/* Test Name */}
								<div>
									<label htmlFor="testName" className="block text-sm font-medium text-gray-700 mb-1">Test Name *</label>
									<input
										type="text"
										id="testName"
										value={testName}
										onChange={(e) => setTestName(e.target.value)}
										className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
										placeholder="e.g., Area With Offset"
									/>
									<p className="text-xs text-gray-500 mt-1">A short, descriptive name for stakeholders.</p>
								</div>

								{/* Fixed Parameters */}
								<div>
									<h3 className="text-lg font-semibold text-gray-900 mb-3">Fixed Parameters</h3>
									<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
										<div>
											<label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-1">Height *</label>
											<input type="number" id="height" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" min="0" step="0.01" />
											<p className="text-xs text-gray-500 mt-1">Numeric value, supports decimals.</p>
										</div>
										<div>
											<label htmlFor="width" className="block text-sm font-medium text-gray-700 mb-1">Width *</label>
											<input type="number" id="width" value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" min="0" step="0.01" />
											<p className="text-xs text-gray-500 mt-1">Numeric value, supports decimals.</p>
										</div>
										<div>
											<label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">Weight *</label>
											<input type="number" id="weight" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" min="0" step="0.01" />
											<p className="text-xs text-gray-500 mt-1">Numeric value, supports decimals.</p>
										</div>
									</div>
								</div>

								{/* Custom Parameters */}
								<div>
									<div className="flex items-center justify-between mb-3">
										<h3 className="text-lg font-semibold text-gray-900">Custom Parameters</h3>
										<button type="button" onClick={addCustomParameter} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Add Parameter</button>
									</div>
									{customParameters.length === 0 && <p className="text-gray-500 text-sm">No custom parameters yet.</p>}
									{customParameters.map((param, index) => (
										<div key={index} className="flex items-center gap-3 mb-3 p-3 border border-gray-200 rounded-md bg-gray-50">
											<input type="text" value={param.name} onChange={(e) => updateCustomParameter(index, 'name', e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Parameter name (e.g., multiplier)" />
											<select value={param.valueType} onChange={(e) => updateCustomParameter(index, 'valueType', e.target.value as 'number' | 'string' | 'boolean')} className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
												<option value="number">Number</option>
												<option value="string">String</option>
												<option value="boolean">Boolean</option>
											</select>
											<button type="button" onClick={() => removeCustomParameter(index)} className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500">Remove</button>
										</div>
									))}
								</div>

								{/* Formula */}
								<div>
									<label htmlFor="formula" className="block text-sm font-medium text-gray-700 mb-1">Calculation Formula *</label>
									<textarea id="formula" value={formula} onChange={(e) => setFormula(e.target.value)} rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g., height * width * multiplier + offset + weight" />
									<p className="text-xs text-gray-500 mt-1">Use variables: <code className="font-mono">height</code>, <code className="font-mono">width</code>, <code className="font-mono">weight</code>, and your custom names.</p>
								</div>
							</div>

							<div className="flex gap-3 pt-2">
								<button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Create Test</button>
								<button type="button" onClick={() => navigate('/')} className="px-6 py-3 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">Cancel</button>
							</div>
						</form>
					</div>

					{/* Summary panel */}
					<aside className="lg:col-span-1">
						<div className="bg-white rounded-lg shadow p-6 space-y-4 sticky top-6">
							<h3 className="text-lg font-semibold text-gray-900">Formula Preview</h3>
							<div className="p-3 rounded-md bg-blue-50 border border-blue-100 text-blue-900">
								<code className="text-sm break-words">{formula || '—'}</code>
							</div>
							<div>
								<p className="text-sm text-gray-700 mb-2 font-medium">Variables detected</p>
								<div className="flex flex-wrap gap-2">
									{formulaVariables.length === 0 && <span className="text-xs text-gray-500">None</span>}
									{formulaVariables.map((v) => {
										const known = knownVariableNames.includes(v);
										return (
											<span key={v} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${known ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
												{v}{known ? '' : ' (missing)'}
											</span>
										);
									})}
								</div>
							</div>
							<div className="text-xs text-gray-600">
								<p className="mb-1 font-medium">Tips</p>
								<ul className="list-disc list-inside space-y-1">
									<li>Use parentheses for order of operations.</li>
									<li>Numbers only participate in math (strings/booleans evaluate differently).</li>
									<li>Keep variable names simple (letters only).</li>
								</ul>
							</div>
						</div>
					</aside>
				</div>
			</div>
		</div>
	);
};

export default CreateTestPage;

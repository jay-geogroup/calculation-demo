import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Test } from '../types';
import { storageService } from '../services/storageService';

const TestListPage: React.FC = () => {
	const navigate = useNavigate();
	const [tests, setTests] = useState<Test[]>([]);
	const [editingTest, setEditingTest] = useState<Test | null>(null);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

	useEffect(() => { loadTests(); }, []);

	const loadTests = () => { setTests(storageService.getAllTests()); };

	const handleEdit = (test: Test) => { setEditingTest(test); };
	const handleSaveEdit = () => {
		if (editingTest) {
			storageService.saveTest(editingTest);
			setEditingTest(null);
			loadTests();
		}
	};
	const handleCancelEdit = () => setEditingTest(null);
	const handleDelete = (testId: string) => { storageService.deleteTest(testId); setShowDeleteConfirm(null); loadTests(); };
	const handleCalculate = (testId: string) => navigate(`/calculate/${testId}`);

	const formatDate = (date: Date) => new Date(date).toLocaleString();

	return (
		<div className="min-h-screen bg-gray-50 py-8">
			<div className="max-w-6xl mx-auto px-4">
				<div className="flex justify-between items-center mb-6">
					<div>
						<h1 className="text-3xl font-bold text-gray-900">Test Management</h1>
						<p className="text-gray-600 mt-1">Create, review, edit, and run calculations for your tests.</p>
					</div>
					<button onClick={() => navigate('/create')} className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Create New Test</button>
				</div>

				{tests.length === 0 ? (
					<div className="bg-white rounded-lg shadow p-8 text-center">
						<p className="text-gray-600 text-lg mb-4">No tests yet.</p>
						<button onClick={() => navigate('/create')} className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Create Your First Test</button>
					</div>
				) : (
					<div className="grid gap-6">
						{tests.map((test) => (
							<div key={test.id} className="bg-white rounded-lg shadow p-6">
								{editingTest?.id === test.id ? (
									<div className="space-y-4">
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											<div>
												<label className="block text-sm font-medium text-gray-700 mb-1">Test Name</label>
												<input type="text" value={editingTest.name} onChange={(e) => setEditingTest({ ...editingTest, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
											</div>
											<div>
												<label className="block text-sm font-medium text-gray-700 mb-1">Formula</label>
												<input type="text" value={editingTest.formula} onChange={(e) => setEditingTest({ ...editingTest, formula: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
											</div>
										</div>
										<div className="flex gap-3">
											<button onClick={handleSaveEdit} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500">Save</button>
											<button onClick={handleCancelEdit} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">Cancel</button>
										</div>
									</div>
								) : (
									<div>
										<div className="flex justify-between items-start mb-4">
											<div>
												<h3 className="text-xl font-semibold text-gray-900 mb-1">{test.name}</h3>
												<p className="text-sm text-gray-500">Created: {formatDate(test.createdAt)}</p>
											</div>
											<div className="flex gap-2">
												<button onClick={() => handleCalculate(test.id)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Calculate</button>
												<button onClick={() => handleEdit(test)} className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500">Edit</button>
												<button onClick={() => setShowDeleteConfirm(test.id)} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500">Delete</button>
											</div>
										</div>

										<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
											<div className="bg-gray-50 p-3 rounded-md">
												<span className="text-sm font-medium text-gray-700">Height:</span>
												<span className="ml-2 text-gray-900">{test.height}</span>
											</div>
											<div className="bg-gray-50 p-3 rounded-md">
												<span className="text-sm font-medium text-gray-700">Width:</span>
												<span className="ml-2 text-gray-900">{test.width}</span>
											</div>
											<div className="bg-gray-50 p-3 rounded-md">
												<span className="text-sm font-medium text-gray-700">Weight:</span>
												<span className="ml-2 text-gray-900">{test.weight}</span>
											</div>
										</div>

										{test.customParameters.length > 0 && (
											<div className="mb-4">
												<h4 className="text-sm font-medium text-gray-700 mb-2">Custom Parameters:</h4>
												<div className="flex flex-wrap gap-2">
													{test.customParameters.map((param, index) => (
														<span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
															{param.name} ({param.valueType})
														</span>
													))}
												</div>
											</div>
										)}

										<div className="bg-gray-50 p-3 rounded-md">
											<span className="text-sm font-medium text-gray-700">Formula:</span>
											<code className="ml-2 text-sm text-gray-900 font-mono break-all">{test.formula}</code>
										</div>
									</div>
								)}

								{showDeleteConfirm === test.id && (
									<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
										<div className="bg-white rounded-lg p-6 max-w-md mx-4">
											<h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Delete</h3>
											<p className="text-gray-600 mb-6">Are you sure you want to delete "{test.name}"? This action cannot be undone.</p>
											<div className="flex gap-3">
												<button onClick={() => handleDelete(test.id)} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500">Delete</button>
												<button onClick={() => setShowDeleteConfirm(null)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">Cancel</button>
											</div>
										</div>
									</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default TestListPage;

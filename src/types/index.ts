export interface CustomParameter {
	name: string;
	valueType: 'number' | 'string' | 'boolean';
}

export interface Test {
	id: string;
	name: string;
	height: number;
	width: number;
	weight: number;
	customParameters: CustomParameter[];
	formula: string;
	createdAt: Date;
}

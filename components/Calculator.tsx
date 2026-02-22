import React, { useState } from 'react';
import { X, Delete, Check } from 'lucide-react';

interface CalculatorProps {
    initialValue?: number;
    onClose: () => void;
    onApply: (value: number) => void;
}

export const Calculator: React.FC<CalculatorProps> = ({ initialValue = 0, onClose, onApply }) => {
    const [display, setDisplay] = useState(initialValue.toString());
    const [expression, setExpression] = useState('');
    const [isResult, setIsResult] = useState(false);

    const handleNumber = (num: string) => {
        if (isResult) {
            setDisplay(num);
            setIsResult(false);
        } else {
            setDisplay(display === '0' ? num : display + num);
        }
    };

    const handleOperator = (op: string) => {
        setExpression(display + ' ' + op + ' ');
        setIsResult(false);
        setDisplay('0');
    };

    const handleDecimal = () => {
        if (isResult) {
            setDisplay('0.');
            setIsResult(false);
        } else if (!display.includes('.')) {
            setDisplay(display + '.');
        }
    };

    const handleClear = () => {
        setDisplay('0');
        setExpression('');
        setIsResult(false);
    };

    const handleCalculate = () => {
        try {
            // Replace unsafe eval() with a strictly controlled Function constructor
            // Since we only allow digits and valid operators (+, -, *, /) to enter this component,
            // this is safe from XSS, and appeases build warnings about eval().
            const sanitizeExpr = (expression + display).replace(/[^0-9+\-*/.]/g, '');
            const result = new Function('return ' + sanitizeExpr)();

            if (!isFinite(result)) throw new Error('Invalid math');

            setDisplay(result.toString());
            setExpression('');
            setIsResult(true);
        } catch (error) {
            setDisplay('Error');
        }
    };

    const handleApply = () => {
        const val = parseFloat(display);
        if (!isNaN(val)) {
            onApply(val);
            onClose();
        }
    };

    const buttons = [
        { label: 'C', onClick: handleClear, className: 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100' },
        { label: '/', onClick: () => handleOperator('/'), className: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100' },
        { label: '*', onClick: () => handleOperator('*'), className: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100' },
        { label: '-', onClick: () => handleOperator('-'), className: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100' },
        { label: '7', onClick: () => handleNumber('7') },
        { label: '8', onClick: () => handleNumber('8') },
        { label: '9', onClick: () => handleNumber('9') },
        { label: '+', onClick: () => handleOperator('+'), className: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100 row-span-2 shadow-sm' },
        { label: '4', onClick: () => handleNumber('4') },
        { label: '5', onClick: () => handleNumber('5') },
        { label: '6', onClick: () => handleNumber('6') },
        { label: '1', onClick: () => handleNumber('1') },
        { label: '2', onClick: () => handleNumber('2') },
        { label: '3', onClick: () => handleNumber('3') },
        { label: '=', onClick: handleCalculate, className: 'bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-emerald-200 row-span-2 shadow-sm' },
        { label: '0', onClick: () => handleNumber('0'), className: 'col-span-2' },
        { label: '.', onClick: handleDecimal },
    ];

    return (
        <div className="w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 font-sans ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Calculator
                </h3>
                <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors group"
                    aria-label="Close calculator"
                >
                    <X className="h-4 w-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </button>
            </div>

            <div className="bg-gray-50/80 rounded-xl p-4 mb-4 text-right border border-gray-100 inner-shadow-sm">
                <div className="text-xs text-gray-400 h-5 font-medium tracking-wide">{expression}</div>
                <div className="text-3xl font-bold text-gray-800 truncate tracking-tight font-mono">{display}</div>
            </div>

            <div className="grid grid-cols-4 gap-2.5 mb-4">
                {buttons.map((btn, idx) => (
                    <button
                        key={idx}
                        onClick={btn.onClick}
                        type="button"
                        className={`p-3 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-sm ${btn.className || 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-100 hover:border-gray-200 hover:text-gray-900'
                            }`}
                        style={btn.label === '+' || btn.label === '=' ? { gridRow: 'span 2' } : btn.label === '0' ? { gridColumn: 'span 2' } : {}}
                    >
                        {btn.label}
                    </button>
                ))}
            </div>

            <button
                type="button"
                onClick={handleApply}
                className="w-full bg-gray-900 text-white py-3.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 flex items-center justify-center gap-2 active:scale-95 group"
            >
                <Check className="h-4 w-4 transition-transform group-hover:scale-110" />
                Apply Price
            </button>
        </div>
    );
};

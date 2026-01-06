import React from 'react';

interface Point {
    id: number;
    x: number;
    y: number;
    r: number;
    hit: boolean;
    timestamp: string;
}

interface ResultsTableProps {
    points: Point[];
}

const parseLocalDateTime = (str: string): Date | null => {
    const match = str.match(/(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2}):(\d{2})/);
    if (!match) return null;
    const [, day, month, year, hours, minutes, seconds] = match;
    return new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day),
        parseInt(hours),
        parseInt(minutes),
        parseInt(seconds)
    );
};

export default function ResultsTable({ points }: ResultsTableProps) {
    return (
        <div className="table-container">
            <table className="table">
                <thead>
                <tr className="table-header">
                    <th>X</th>
                    <th>Y</th>
                    <th>R</th>
                    <th>Текущее время</th>
                    <th>Результат</th>
                </tr>
                </thead>
                <tbody>
                {points.map((p) => {
                    const date = parseLocalDateTime(p.timestamp);
                    return (
                        <tr key={p.id}>
                            <td>{p.x}</td>
                            <td>{p.y.toFixed(2)}</td>
                            <td>{p.r}</td>
                            <td>
                                {date
                                    ? date.toLocaleString('ru-RU')
                                    : 'Неверная дата'}
                            </td>
                            <td style={{ color: p.hit ? 'green' : 'red', fontWeight: 'bold' }}>
                                {p.hit ? '✓' : '✗'}
                            </td>
                        </tr>
                    );
                })}
                </tbody>
            </table>
        </div>
    );
}
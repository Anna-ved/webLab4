import React, {useEffect, useRef, useCallback, useState} from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import axios from 'axios';
import { useAddPointMutation } from '../store/api';

interface Point {
    x: number;
    y: number;
    r: number;
    hit: boolean;
    timestamp?: string;
}

export default function AreaChart({ points }: { points: Point[] }) {
    const svgRef = useRef<SVGSVGElement>(null);
    const r = useSelector((state: RootState) => state.points.r);
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [addPoint, { isLoading }] = useAddPointMutation();

    const drawArea = useCallback(() => {
        if (!svgRef.current) return;
        const svg = svgRef.current;
        const numericR = Number(r) || 1;


        svg.querySelectorAll('.point').forEach(p => p.remove());
        const area = svg.querySelector('#area-path') as SVGPathElement;
        if (area && numericR !== 0) {
            const scale = 40;

            const path = `
                M 150 150 
                L ${150 - (numericR/2) * scale} 150 
                L ${150 - (numericR/2) * scale} ${150 - numericR * scale} 
                L 150 ${150 - numericR * scale} 
                Z
                M 150 150 
                L ${150 - (numericR/2) * scale} 150  
                C ${150 - (numericR/2) * scale} ${150 + (numericR/4) * scale} ${150 - (numericR/4) * scale} ${150 + (numericR/2) * scale} ${150} ${150 + (numericR/2) * scale}
                Z
                M 150 150 
                L ${150 + numericR * scale} 150 
                L 150 ${150 - (numericR/2) * scale} 
                Z
            `;

            area.setAttribute('d', path);
        }
        const lastPoint = points[0];
        if (lastPoint && Math.abs(lastPoint.r) === Math.abs(numericR)) {
            const scale = 40;
            const cx = 150 + lastPoint.x * scale;
            const cy = 150 - lastPoint.y * scale;

            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', cx.toString());
            circle.setAttribute('cy', cy.toString());
            circle.setAttribute('r', '3');
            circle.setAttribute('fill', lastPoint.hit ? '#00ff00' : '#ff0000');
            circle.setAttribute('class', 'point');
            svg.appendChild(circle);
        }
    }, [r, points]);

    useEffect(() => {
        drawArea();
    }, [r, points]);

    const handleClick = async (e: React.MouseEvent<SVGSVGElement>) => {
        if (!r || r === '' || Number(r) === 0) {
            setErrorMessage('Сначала выберите R (не равный 0)!');
            return;
        }

        const svg = e.currentTarget;
        const rect = svg.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        const numericR = Number(r);
        const scale = 40;
        const x = (clickX - 150) / scale;
        const y = (150 - clickY) / scale;

        try {
            await addPoint({ x, y, r: numericR }).unwrap();
        } catch (error: any) {
            if (error?.status === 401) {
                setErrorMessage('Сессия истекла. Пожалуйста, войдите снова.');
            } else {
                setErrorMessage('Ошибка при отправке точки');
            }
        }
    };

    return (
        <div style={{ marginBottom: '20px' }}>
            <h3 style={{ textAlign: 'center', marginBottom: '10px' }}>
                График (R = {r || 'не выбран'})
            </h3>

            {errorMessage && (
                <div style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>
                    {errorMessage}
                </div>
            )}

            <svg
                ref={svgRef}
                width="300"
                height="300"
                viewBox="0 0 300 300"
                onClick={handleClick}
                style={{
                    cursor: 'crosshair',
                    display: 'block',
                    margin: '0 auto'
                }}
            >
                <rect width="100%" height="100%" fill="transparent" />

                <line x1="0" x2="300" y1="150" y2="150" stroke="#fff" strokeWidth="1" />
                <line x1="150" x2="150" y1="0" y2="300" stroke="#fff" strokeWidth="1" />

                <polygon points="150,0 145,10 155,10" fill="#fff" />
                <polygon points="300,150 290,145 290,155" fill="#fff" />

                <text x="290" y="140" fill="#fff" fontSize="12">X</text>
                <text x="160" y="20" fill="#fff" fontSize="12">Y</text>
                <path
                    id="area-path"
                    fill="#6f8ab7"
                    fillOpacity="0.5"
                    stroke="#4a6491"
                    strokeWidth="0.5"
                />

                {r && Number(r) !== 0 && (
                    <>
                        <text x={150 - Math.abs(Number(r))*30 - 10} y="165" fontSize="10" fill="#fff">
                            {Number(r) > 0 ? '-R' : 'R'}
                        </text>
                        <text x={150 - Math.abs(Number(r)/2)*30 - 10} y="165" fontSize="10" fill="#fff">
                            {Number(r) > 0 ? '-R/2' : 'R/2'}
                        </text>
                        <text x={150 + Math.abs(Number(r)/2)*30 - 10} y="165" fontSize="10" fill="#fff">
                            {Number(r) > 0 ? 'R/2' : '-R/2'}
                        </text>
                        <text x={150 + Math.abs(Number(r))*30 - 10} y="165" fontSize="10" fill="#fff">
                            {Number(r) > 0 ? 'R' : '-R'}
                        </text>

                        <text x="160" y={150 - Math.abs(Number(r))*30 + 5} fontSize="10" fill="#fff">
                            {Number(r) > 0 ? 'R' : '-R'}
                        </text>
                        <text x="160" y={150 - Math.abs(Number(r)/2)*30 + 5} fontSize="10" fill="#fff">
                            {Number(r) > 0 ? 'R/2' : '-R/2'}
                        </text>
                        <text x="160" y={150 + Math.abs(Number(r)/2)*30 + 5} fontSize="10" fill="#fff">
                            {Number(r) > 0 ? '-R/2' : 'R/2'}
                        </text>
                        <text x="160" y={150 + Math.abs(Number(r))*30 + 5} fontSize="10" fill="#fff">
                            {Number(r) > 0 ? '-R' : 'R'}
                        </text>
                    </>
                )}
            </svg>
        </div>
    );
}
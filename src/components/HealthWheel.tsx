import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface Category {
  name: string;
  value: number;
  target: number;
}

interface HealthWheelProps {
  categories: Category[];
  onValueChange: (index: number, type: 'value' | 'target', newValue: number) => void;
}

const HealthWheel: React.FC<HealthWheelProps> = ({ categories, onValueChange }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 400;
    const height = 400;
    const margin = 40;
    const radius = Math.min(width, height) / 2 - margin;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const angleStep = (Math.PI * 2) / categories.length;

    // Draw background circles
    const levels = 10;
    for (let i = 1; i <= levels; i++) {
      const r = (radius / levels) * i;
      g.append('circle')
        .attr('r', r)
        .attr('fill', 'none')
        .attr('stroke', '#e5e7eb')
        .attr('stroke-dasharray', '4 4');
      
      if (i % 2 === 0) {
        g.append('text')
          .attr('y', -r)
          .attr('dy', '0.35em')
          .attr('font-size', '10px')
          .attr('fill', '#9ca3af')
          .attr('text-anchor', 'middle')
          .text(i);
      }
    }

    // Draw axes
    categories.forEach((cat, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      g.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', x)
        .attr('y2', y)
        .attr('stroke', '#d1d5db');

      // Labels
      const labelRadius = radius + 25;
      const lx = Math.cos(angle) * labelRadius;
      const ly = Math.sin(angle) * labelRadius;

      g.append('text')
        .attr('x', lx)
        .attr('y', ly)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('font-size', '12px')
        .attr('font-weight', '500')
        .attr('fill', '#374151')
        .text(cat.name);
    });

    // Draw Target Area (Outer/Desired)
    const lineGenerator = d3.lineRadial<Category>()
      .angle((_, i) => i * angleStep)
      .radius(d => (d.target / 10) * radius)
      .curve(d3.curveLinearClosed);

    g.append('path')
      .datum(categories)
      .attr('d', lineGenerator)
      .attr('fill', 'rgba(59, 130, 246, 0.1)')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5 5');

    // Draw Current Area (Inner/Actual)
    const currentLineGenerator = d3.lineRadial<Category>()
      .angle((_, i) => i * angleStep)
      .radius(d => (d.value / 10) * radius)
      .curve(d3.curveLinearClosed);

    g.append('path')
      .datum(categories)
      .attr('d', currentLineGenerator)
      .attr('fill', 'rgba(239, 68, 68, 0.3)')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 3);

    // Interactive dots for current values
    categories.forEach((cat, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const r = (cat.value / 10) * radius;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;

      g.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 6)
        .attr('fill', '#ef4444')
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .style('cursor', 'pointer')
        .on('mouseover', function() {
          d3.select(this).attr('r', 8);
        })
        .on('mouseout', function() {
          d3.select(this).attr('r', 6);
        });
    });

  }, [categories]);

  return (
    <div className="flex justify-center items-center bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <svg ref={svgRef} width="400" height="400" viewBox="0 0 400 400" className="max-w-full h-auto" />
    </div>
  );
};

export default HealthWheel;

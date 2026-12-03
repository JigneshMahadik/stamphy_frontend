import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="bg-white border border-[#E1E5E2] rounded-xl px-6 py-12 text-center flex flex-col items-center justify-center">
      <div className="h-12 w-12 rounded-xl bg-[#F1F3F2] text-[#777F79] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#171A18]">{title}</h3>
      <p className="text-sm text-[#777F79] max-w-sm mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

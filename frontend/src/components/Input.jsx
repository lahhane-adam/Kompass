import React from 'react';

const Input = ({ label, ...props }) => {
  return (
    <div className="mb-4">
      {label && <label className="block mb-1 text-sm text-gray-700">{label}</label>}
      <input
        {...props}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring focus:border-blue-500"
      />
    </div>
  );
};

export default Input;
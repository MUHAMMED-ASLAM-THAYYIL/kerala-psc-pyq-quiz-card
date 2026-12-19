import { useState } from "react";
import "./Counter.css";

const Counter = () => {
  const [count, setCount] = useState(0);
  return (
    <div className="counter">
      <div className="counter__value">{count}</div>
      <div className="counter__controls">
        <button
          className="counter__button counter__button--decrease"
          onClick={() => setCount(count - 1)}
        >
          -
        </button>
        <button
          className="counter__button counter__button--reset"
          onClick={() => setCount(0)}
        >
          Reset
        </button>
        <button
          className="counter__button counter__button--increase"
          onClick={() => setCount(count +1)}
        >
          +
        </button>
      </div>
    </div>
  );
};

export default Counter;

import { useState } from 'react';
import { Link } from 'react-router-dom';

const format = new Intl.NumberFormat('bn-BD').format;

export function PriceDemo() {
  const [count, setCount] = useState(2);
  const price = 50;

  return (
    <section className="price-demo" aria-labelledby="demo-title">
      <div>
        <span className="lesson-kicker">হাতে-কলমে JavaScript</span>
        <h2 id="demo-title">কটি খাতা কিনবে?</h2>
        <p>একটি খাতার দাম {format(price)} টাকা। সংখ্যা বদলে মোট দাম দেখো।</p>
        <div className="quantity">
          <button type="button" aria-label="একটি খাতা কমাও" disabled={count === 1}
            onClick={() => setCount(count - 1)}>−</button>
          <output>{format(count)}টি</output>
          <button type="button" aria-label="একটি খাতা বাড়াও" disabled={count === 5}
            onClick={() => setCount(count + 1)}>+</button>
        </div>
      </div>
      <div className="demo-result">
        <div className="notebooks" aria-hidden="true">
          {Array.from({ length: count }, (_, index) => <span key={index} />)}
        </div>
        <output>{format(price)} × {format(count)} = <strong>{format(price * count)} টাকা</strong></output>
        <Link to="/try" state={{
          code: `// খাতার সংখ্যা বদলে আবার চালাও।\nconst price = ${price};\nconst count = ${count};\nconsole.log("মোট দাম", price * count, "টাকা");`,
        }}>হিসাবের কোড চালাও →</Link>
      </div>
    </section>
  );
}

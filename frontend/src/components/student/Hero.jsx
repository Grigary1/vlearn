import React from 'react'
import { assets } from '../../assets/assets'
import SearchBar from './SearchBar';

const Hero = () => {
  return (
    <div className="flex flex-col items-center justify-center w-full md:pt-36 pt-20 px-7 md:px-0 space-y-7 text-center bg-gradient-to-b from-cyan-100/70">
      <h1 className="md:text-[36px] md:leading-[44px] text-[28px] relative font-bold text-gray-800 max-w-3xl mx-auto">
        Learn skills that shape your future
        <span className="text-blue-600"> Anytime, Anywhere.</span>
        <img className="md:block hidden absolute -bottom-7 right-" src={assets.sketch} alt="decorative illustration" />
      </h1>

      <p className="md:block hidden text-gray-500 max-w-2xl mx-auto">
        V-Learn is your personalized learning hub. Explore expert-led courses and grow in technology, design, business, and more—with lifetime access, hands-on learning, and certificates that boost your career.
      </p>

      <p className="md:hidden text-gray-500 max-w-sm mx-auto">
        Learn anything, anytime. Expert-led courses with lifetime access and certificates to boost your career.
      </p>

      <SearchBar />
    </div>
  );
};

export default Hero;

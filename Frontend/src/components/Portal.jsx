// Frontend/src/components/Portal.jsx
import React from 'react';
import { Link } from 'react-router'; // or 'react-router-dom' depending on your setup
import Navbar from './Navbar';

const Portal = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-200">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
            What would you like to do today?
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Choose whether you want to craft the perfect ATS-friendly resume for a specific job, or generate a tailored interview preparation strategy.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Card 1: Resume Optimization */}
          <div className="bg-[#11111a] border border-slate-800 rounded-2xl p-8 hover:border-indigo-500/50 transition-all group flex flex-col h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-24 h-24 text-indigo-500" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2.5L17.5 9H13V4.5zM6 20V4h5v7h7v9H6z"/></svg>
            </div>
            
            <h2 className="text-2xl font-bold mb-3 text-white">Resume Studio</h2>
            <p className="text-slate-400 mb-8 flex-grow z-10">
              Build a brand new ATS-optimized resume from scratch, or upload your existing resume and let our AI tailor it perfectly to match a specific Job Description.
            </p>
            
            <div className="flex flex-col gap-3 z-10">
              <Link 
                to="/resume/optimize" 
                className="w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                Optimize Existing Resume
              </Link>
              <Link 
                to="/resume/new" 
                className="w-full text-center bg-slate-800 hover:bg-slate-700 text-slate-200 py-3 px-6 rounded-lg font-medium transition-colors border border-slate-700"
              >
                Create from Scratch
              </Link>
            </div>
          </div>

          {/* Card 2: Interview Preparation */}
          <div className="bg-[#11111a] border border-slate-800 rounded-2xl p-8 hover:border-emerald-500/50 transition-all group flex flex-col h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-24 h-24 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            </div>

            <h2 className="text-2xl font-bold mb-3 text-white">Interview Planner</h2>
            <p className="text-slate-400 mb-8 flex-grow z-10">
              Paste your target Job Description and upload your resume. Our AI will generate a custom match score, identify skill gaps, and build a day-by-day preparation roadmap.
            </p>
            
            <div className="flex flex-col justify-end mt-auto z-10">
              <Link 
                to="/interview/new" 
                className="w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                Generate Interview Strategy
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Portal;

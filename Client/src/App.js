import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Answer from './Answer';

const App = () => {
  return (
    <Routes>
      <Route path="/factory/:factoryId/user/:userId/answers" element={<Answer />} />
      <Route path="/factory/:factoryId/question/:questionId/answers" element={<Answer />} />
    </Routes>
  );
};

export default App; 
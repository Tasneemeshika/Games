import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './homepage';
import Privacy from './privacy';
import Term from './term';
 import Games from './games';
 import Rockpaperscissor from './rockpaperscissor';
 import Startrock from './startrock';
 import TicTacToe from './tictactoe';
  import Starttic from './starttic';
   import Startsnake from './startsnake';
    import Snake from './snake';
    import Startmine from './startmine';
    import Mine from './mine';
    import Starttype from './starttype';
    import Type from './type';
    import Startmole from './startmole';
    import Mole from './mole';
    import Login from './login';
    import Register from './register';
    import Review from './review';
    import Type1 from './type1';
 import Type2 from './type2';
  import Type3 from './type3';
  import Type4 from './type4';
    import Type5 from './type5';
import Type6 from './type6';
import PacmanGame from './pac';
import PacmanGame1 from './pac1';
import Pac5 from './pac5';
import Use from './use';
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/term" element={<Term />} />
      <Route path="/games" element={<Games/>} />
      <Route path="/rockpaperscissor" element={<Rockpaperscissor/>} />
       <Route path="/tictactoe" element={<TicTacToe/>} />
        <Route path="/startrock" element={<Startrock/>} />
        <Route path="/starttic" element={<Starttic/>} />
        <Route path="/startsnake" element={<Startsnake/>} />
        <Route path="/snake" element={<Snake/>} />
         <Route path="/startmine" element={<Startmine/>} />
          <Route path="/mine" element={<Mine/>} />
          <Route path="/starttype" element={<Starttype/>} />
          <Route path="/type" element={<Type/>} />
          <Route path="/startmole" element={<Startmole/>} />
          <Route path="/mole" element={<Mole/>} />
           <Route path="/login" element={<Login/>} />
            <Route path="/register" element={<Register/>} />
             <Route path="/review" element={<Review/>} />
              <Route path="/type1" element={<Type1/>} />
               <Route path="/type2" element={<Type2/>} />
               <Route path="/type3" element={<Type3/>} />
               <Route path="/type4" element={<Type4/>} />
               <Route path="/type5" element={<Type5/>} />
               <Route path="/type6" element={<Type6/>} />
               <Route path="/pac" element={<PacmanGame/>} />
               <Route path="/pac1" element={<PacmanGame1/>} />
                   <Route path="/pac5" element={<Pac5/>} />
                    <Route path="/use" element={<Use/>} />
    
    </Routes>
  );
}

export default App;

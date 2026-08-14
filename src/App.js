import React, { useState } from 'react';
import './App.css';

const BOARD_SIZE = 8;
const MINES_COUNT = 10;

// Função para criar e inicializar o tabuleiro
function createBoard() {
  const board = Array(BOARD_SIZE).fill(null).map(() =>
    Array(BOARD_SIZE).fill(null).map(() => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      neighborMines: 0,
    }))
  );

  // Posiciona as minas aleatoriamente
  let placedMines = 0;
  while (placedMines < MINES_COUNT) {
    const r = Math.floor(Math.random() * BOARD_SIZE);
    const c = Math.floor(Math.random() * BOARD_SIZE);
    if (!board[r][c].isMine) {
      board[r][c].isMine = true;
      placedMines++;
    }
  }

  // Calcula o número de minas vizinhas para cada célula
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (!board[r][c].isMine) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
              if (board[nr][nc].isMine) count++;
            }
          }
        }
        board[r][c].neighborMines = count;
      }
    }
  }

  return board;
}

function App() {
  const [board, setBoard] = useState(createBoard);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  // Reinicia o jogo
  const resetGame = () => {
    setBoard(createBoard());
    setGameOver(false);
    setWon(false);
  };

  // Revela uma célula
  const revealCell = (r, c) => {
    if (gameOver || won || board[r][c].isRevealed || board[r][c].isFlagged) return;

    const newBoard = board.map(row => row.map(cell => ({ ...cell })));

    // Se acertou uma mina: Game Over
    if (newBoard[r][c].isMine) {
      newBoard.forEach(row => row.forEach(cell => {
        if (cell.isMine) cell.isRevealed = true;
      }));
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    // Revelação em cascata para áreas vazias (neighborMines === 0)
    const floodFill = (row, col) => {
      if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;
      const cell = newBoard[row][col];
      if (cell.isRevealed || cell.isFlagged || cell.isMine) return;

      cell.isRevealed = true;

      if (cell.neighborMines === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) floodFill(row + dr, col + dc);
          }
        }
      }
    };

    floodFill(r, c);
    setBoard(newBoard);

    // Verifica se o jogador venceu
    let unrevealedSafeCells = 0;
    newBoard.forEach(row => row.forEach(cell => {
      if (!cell.isMine && !cell.isRevealed) unrevealedSafeCells++;
    }));

    if (unrevealedSafeCells === 0) {
      setWon(true);
    }
  };

  // Alterna a bandeira (botão direito do mouse)
  const toggleFlag = (e, r, c) => {
    e.preventDefault();
    if (gameOver || won || board[r][c].isRevealed) return;

    const newBoard = board.map(row => row.map(cell => ({ ...cell })));
    newBoard[r][c].isFlagged = !newBoard[r][c].isFlagged;
    setBoard(newBoard);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Campo Minado</h1>
        
        <div className="status">
          {gameOver && <span className="game-over">💥 Fim de Jogo!</span>}
          {won && <span className="game-won">🎉 Você Venceu!</span>}
          {!gameOver && !won && <span>Minas: {MINES_COUNT}</span>}
        </div>

        <button className="reset-btn" onClick={resetGame}>
          {gameOver ? '🔄 Tentar Novamente' : won ? '😎 Jogar De Novo' : '🔄 Reiniciar'}
        </button>

        <div className="board">
          {board.map((row, rIdx) => (
            <div key={rIdx} className="board-row">
              {row.map((cell, cIdx) => {
                let content = '';
                if (cell.isRevealed) {
                  if (cell.isMine) content = '💣';
                  else if (cell.neighborMines > 0) content = cell.neighborMines;
                } else if (cell.isFlagged) {
                  content = '🚩';
                }

                return (
                  <button
                    key={cIdx}
                    className={`cell ${cell.isRevealed ? 'revealed' : ''}`}
                    data-count={cell.isRevealed && cell.neighborMines > 0 ? cell.neighborMines : undefined}
                    onClick={() => revealCell(rIdx, cIdx)}
                    onContextMenu={(e) => toggleFlag(e, rIdx, cIdx)}
                  >
                    {content}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </header>
    </div>
  );
}

export default App;
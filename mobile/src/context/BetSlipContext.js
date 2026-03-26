import React, { createContext, useContext, useState } from 'react';

const BetSlipContext = createContext(null);

export function BetSlipProvider({ children }) {
  const [selections, setSelections] = useState([]);

  function addSelection(selection) {
    setSelections(prev => {
      const exists = prev.find(
        s => s.eventId === selection.eventId && s.market === selection.market
      );
      if (exists) {
        if (exists.selectionKey === selection.selectionKey) {
          return prev.filter(s => !(s.eventId === selection.eventId && s.market === selection.market));
        }
        return prev.map(s =>
          s.eventId === selection.eventId && s.market === selection.market
            ? { ...selection, stake: s.stake }
            : s
        );
      }
      return [...prev, { ...selection, stake: '' }];
    });
  }

  function removeSelection(eventId, market) {
    setSelections(prev => prev.filter(s => !(s.eventId === eventId && s.market === market)));
  }

  function updateStake(eventId, market, stake) {
    setSelections(prev =>
      prev.map(s => s.eventId === eventId && s.market === market ? { ...s, stake } : s)
    );
  }

  function clearSlip() {
    setSelections([]);
  }

  function isSelected(eventId, market, selectionKey) {
    return selections.some(
      s => s.eventId === eventId && s.market === market && s.selectionKey === selectionKey
    );
  }

  const totalStake = selections.reduce((sum, s) => sum + (parseFloat(s.stake) || 0), 0);
  const totalPotentialWin = selections.reduce(
    (sum, s) => sum + (parseFloat(s.stake) || 0) * s.odds,
    0
  );

  return (
    <BetSlipContext.Provider value={{
      selections,
      addSelection,
      removeSelection,
      updateStake,
      clearSlip,
      isSelected,
      totalStake,
      totalPotentialWin,
      count: selections.length,
    }}>
      {children}
    </BetSlipContext.Provider>
  );
}

export function useBetSlip() {
  return useContext(BetSlipContext);
}

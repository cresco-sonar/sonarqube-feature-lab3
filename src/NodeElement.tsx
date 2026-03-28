import React, { ChangeEvent, useRef, useEffect } from 'react';
import { useAtomValue } from 'jotai';

import { appState, useActions } from './state';
import { useAutoFocus, usePrefersDarkMode } from './hooks';

function NodeElement(props: { nodeId: string }) {
  const state = useAtomValue(appState);
  const node = state.idMap[props.nodeId];
  const inputRef = useAutoFocus<HTMLInputElement>([state.editingId]);
  const textRef = useRef<HTMLElement>(null);
  const { editNode, selectNode, setTmpName, completeNodeEditing } = useActions();

  useEffect(() => {
    if (node.id === state.selectingId) {
      textRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [state.selectingId]);

  const isDarkMode = usePrefersDarkMode();

  const onDoubleClick = () => {
    editNode(props.nodeId, node.name);
  };

  const onClick = () => {
    selectNode(props.nodeId);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.value;
    setTmpName(name);
  };

  const onBlur = () => {
    completeNodeEditing();
  };

  let children: JSX.Element | null = null;
  if (node.children.length > 0) {
    children = (
      <ul>
        {node.children.map((id) => (
          <NodeElement nodeId={id} key={id} />
        ))}
      </ul>
    );
  }

  return (
    <li
      style={{
        position: 'relative',
      }}
    >
      {props.nodeId === state.editingId ? (
        <input type="text" value={state.tmpName || ''} onChange={onChange} ref={inputRef} onBlur={onBlur} />
      ) : (
        <>
          <p
            style={{
              position: 'absolute',
              top: '-33px',
              width: '100%',
              height: '16px',
            }}
          ></p>
          <p onClick={onClick} onDoubleClick={onDoubleClick}>
            <span
              ref={textRef}
              style={{
                backgroundColor: props.nodeId === state.selectingId ? 'cyan' : backgroundNode,
                color: isDarkMode ? 'white' : 'black',
              }}
            >
              {node.name}
            </span>
          </p>
        </>
      )}
      {children}
    </li>
  );
}

export default NodeElement;

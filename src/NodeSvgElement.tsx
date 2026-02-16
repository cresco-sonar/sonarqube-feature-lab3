import React, { ChangeEvent, useState } from 'react';
import { useAtomValue } from 'jotai';

import { calculatedAppState, useActions, Geometry } from './state';
import LineSvgElement from './LineSvgElement';

import { getTextWidth } from './actions/utils';
import { useAutoFocus, usePrefersDarkMode } from './hooks';

function NodeSvgElement(props: { nodeId: string }) {
  const state = useAtomValue(calculatedAppState);
  const node = state.idMap[props.nodeId];

  const inputRef = useAutoFocus<HTMLInputElement>([state.editingId]);

  const [isHover, setIsHover] = useState(false);

  const { editNode, setTmpName, selectNode, completeNodeEditing } = useActions();

  const isDarkMode = usePrefersDarkMode();

  const onClick = () => {
    selectNode(props.nodeId);
  };

  const onDoubleClick = () => {
    editNode(props.nodeId, node.name);
    setIsHover(false);
  };

  const onMouseEnter = () => {
    setIsHover(true);
  };

  const onMouseLeave = () => {
    setIsHover(false);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.value;
    setTmpName(name);
  };

  const onBlur = () => {
    completeNodeEditing();
  };

  let children: JSX.Element[] | null = null;
  if (node.children.length > 0) {
    children = node.children.map((id: string) => (
      <React.Fragment key={id}>
        <NodeSvgElement nodeId={id} />
        <LineSvgElement parentNodeId={props.nodeId} childNodeId={id} />
      </React.Fragment>
    ));
  }

  const geometry: Geometry = node.ephemeral?.geometry || {
    calculatingTop: 0,
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  };
  const nodeWidth = getTextWidth(node.name);

  return (
    <>
      {children}
      {props.nodeId === state.editingId ? (
        <foreignObject
          x={geometry.left}
          y={geometry.calculatingTop + geometry.height / 2 - 13}
          width="100%"
          height={geometry.height}
        >
          <input type="text" value={state.tmpName || ''} onChange={onChange} ref={inputRef} onBlur={onBlur} />
        </foreignObject>
      ) : (
        <>
          <text
            style={{ userSelect: 'none' }}
            fill={props.nodeId === state.selectingId ? 'cyan' : 'black'}
            x={geometry.left}
            y={geometry.calculatingTop + geometry.height / 2 + 5}
          >
            {node.name}
          </text>
          <foreignObject
            x={geometry.left}
            y={geometry.calculatingTop + geometry.height / 2 - 10 - 10}
            width={nodeWidth}
            height={geometry.height + 10}
          >
            {state.draggingId ? (
              <>
                <div
                  style={{
                    position: 'absolute',
                    backgroundColor: 'transparent',
                    opacity: 0.5,
                    width: nodeWidth,
                    height: '10px',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    opacity: 0.5,
                    width: nodeWidth,
                    height: '20px',
                  }}
                />
              </>
            ) : (
              <div
                onClick={onClick}
                onDoubleClick={onDoubleClick}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                style={{
                  position: 'absolute',
                  top: '10px',
                  opacity: 0.5,
                  width: nodeWidth,
                  height: '20px',
                  background: isHover ? 'yellow' : 'inherit',
                }}
              />
            )}
          </foreignObject>
        </>
      )}
    </>
  );
}

export default NodeSvgElement;

import type { Isle } from './plan';

/** Grass, rock and signature colours of each island. The valley and the inside share them. */
export const isleLook: Record<Isle['id'] | 'french', { grass: [string, string]; rock: [string, string]; hue: string; leaf: string[] }> = {
  ku: { grass: ['#6fae3f', '#a8cf55'], rock: ['#b78a57', '#7a563a'], hue: '#2f8fe6', leaf: ['#d6a21f', '#efc33a', '#ffe06a', '#fff0a6'] },
  doinu: { grass: ['#5f9f58', '#94cd74'], rock: ['#8d76a8', '#54407c'], hue: '#f0872c', leaf: ['#7b3fae', '#a15fd0', '#cf8fe8', '#f0c4ff'] },
  bira: { grass: ['#4f9a4c', '#86c763'], rock: ['#8f8778', '#5b5348'], hue: '#17a673', leaf: ['#3f7f35', '#5f9f3c', '#8cc24a', '#bfe065'] },
  zientzia: { grass: ['#4d93a0', '#83c9c4'], rock: ['#66788f', '#3a475a'], hue: '#22b8e0', leaf: ['#2f7f9c', '#45a5bd', '#7fd0d8', '#c4f0ec'] },
  natura: { grass: ['#4f9a35', '#8fcb4c'], rock: ['#8a6f4e', '#574430'], hue: '#3aa845', leaf: ['#2f6d3c', '#4b8f45', '#76b04c', '#a3cd58'] },
  historia: { grass: ['#a39a4a', '#d3c26a'], rock: ['#bd8f62', '#7c5638'], hue: '#d9652f', leaf: ['#a63f1f', '#d6671f', '#f09a26', '#ffd34f'] },
  arte: { grass: ['#6db36a', '#a5dc8e'], rock: ['#c48fa4', '#855468'], hue: '#e4488f', leaf: ['#d64f8a', '#f07fae', '#ffa9c9', '#ffd6e6'] },
  english: { grass: ['#5aa24f', '#93cf6a'], rock: ['#9b7f62', '#5f4a38'], hue: '#d9402f', leaf: ['#3f7f35', '#5f9f3c', '#8cc24a', '#bfe065'] },
  french: { grass: ['#7fae5c', '#b5d583'], rock: ['#a89a86', '#6b5f52'], hue: '#3f6fe0', leaf: ['#4f8a3f', '#79ad4c', '#a7cb5f', '#dbe58a'] },
  habia: { grass: ['#7fae6c', '#c3dc9a'], rock: ['#a9977f', '#6a5a4a'], hue: '#ffb52e', leaf: ['#b8860b', '#e0a92a', '#ffd34f', '#ffefae'] },
};

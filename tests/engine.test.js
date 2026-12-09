import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../js/engine.js';
import { tokenize } from '../js/tokenizer.js';

const closeTo = (actual, expected, tolerance = 1e-12) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Esperado ${expected}, recebido ${actual}`);
};

test('operações aritméticas básicas', () => {
  assert.equal(calculate('2+3*4'), 14);
  assert.equal(calculate('(2+3)*4'), 20);
  assert.equal(calculate('18/3-2'), 4);
  assert.equal(calculate('10%'), 0.1);
  assert.equal(calculate('200*10%'), 20);
  assert.equal(calculate('200+10%'), 220);
  assert.equal(calculate('200-10%'), 180);
  assert.equal(calculate('200+10%+10%'), 242);
  assert.equal(calculate('200/10%'), 2000);
  assert.equal(calculate('200+(-10%)'), 180);
  assert.equal(calculate('-50%'), -0.5);
});

test('sinais unários e precedência da potência', () => {
  assert.equal(calculate('-2'), -2);
  assert.equal(calculate('-(2+3)'), -5);
  assert.equal(calculate('-2^2'), -4);
  assert.equal(calculate('(-2)^2'), 4);
  assert.equal(calculate('2^-2'), 0.25);
  assert.equal(calculate('2^3^2'), 512);
});

test('funções científicas e constantes', () => {
  assert.equal(calculate('sqrt(81)'), 9);
  assert.equal(calculate('cbrt(27)'), 3);
  assert.equal(calculate('fact(5)'), 120);
  assert.equal(calculate('log(100)'), 2);
  closeTo(calculate('ln(e)'), 1);
  closeTo(calculate('sin(pi/2)'), 1);
  assert.equal(calculate('abs(-12)'), 12);
  closeTo(calculate('asin(1)'), Math.PI / 2);
  assert.equal(calculate('acos(1)'), 0);
  closeTo(calculate('atan(1)'), Math.PI / 4);
  assert.equal(calculate('sinh(0)'), 0);
  assert.equal(calculate('cosh(0)'), 1);
  assert.equal(calculate('tanh(0)'), 0);
});

test('rejeita entradas e expressões malformadas', () => {
  for (const expression of [
    '', '1+', '*2', '1..2', '1/0', '2(3)', '(2+3', 'sqrt(-1)', 'tan(pi/2)',
    'log(0)', 'unknown(2)', '()', 'sin()', 'sin cos(0)', '1 2', '1+*2', '1)'
  ]) {
    assert.throws(() => calculate(expression), Error, expression);
  }
});

test('rejeita entradas excessivas e tokens inválidos', () => {
  assert.throws(() => tokenize('1'.repeat(1001)));
  assert.throws(() => tokenize('1.2.3'));
  assert.throws(() => tokenize('window.alert(1)'));
  assert.throws(() => calculate('fact(171)'));
  assert.throws(() => calculate('1e309'));
  assert.throws(() => calculate('1e'));
});

test('preserva resultados finitos, notação científica e operações encadeadas', () => {
  closeTo(calculate('0.5+0.25*2'), 1);
  closeTo(calculate('2^(1+2)'), 8);
  closeTo(calculate('1e-7+1'), 1.0000001);
  assert.equal(calculate('1e+21/1e+21'), 1);
  assert.equal(calculate('tan(0)'), 0);
  assert.equal(calculate('2.'), 2);
  assert.equal(calculate('.5+0.5'), 1);
  assert.equal(calculate('sqrt(cbrt(729))'), 3);
  assert.equal(calculate('--2'), 2);
  assert.equal(calculate('2*-3'), -6);
  closeTo(calculate('sin(cos(0))'), Math.sin(1));
});


test('cobre todos os grupos de funções e limites matemáticos', () => {
  assert.equal(calculate('sqrt(0)'), 0);
  assert.equal(calculate('cbrt(-8)'), -2);
  assert.equal(calculate('fact(0)'), 1);
  assert.equal(calculate('fact(1)'), 1);
  assert.ok(Number.isFinite(calculate('fact(170)')));
  assert.equal(calculate('sin(0)'), 0);
  assert.equal(calculate('cos(0)'), 1);
  closeTo(calculate('tan(pi/4)'), 1);
  closeTo(calculate('asin(-1)'), -Math.PI / 2);
  closeTo(calculate('acos(-1)'), Math.PI);
  closeTo(calculate('atan(-1)'), -Math.PI / 4);
  assert.equal(calculate('abs(-0)'), 0);
  assert.equal(calculate('sinh(1)'), Math.sinh(1));
  assert.equal(calculate('cosh(1)'), Math.cosh(1));
  assert.equal(calculate('tanh(1)'), Math.tanh(1));
  assert.equal(calculate('log(1)'), 0);
  assert.equal(calculate('ln(1)'), 0);
});

test('rejeita combinações sintáticas ambíguas e domínios inválidos', () => {
  for (const expression of [
    '1+', '+', '-', '1**2', '1//2', '1+()', '10%3', '(1+)', 'sin(1 2)',
    'pi e', '2sin(0)', 'sin(0)cos(0)', '2(3)', 'sqrt(-0.1)',
    'asin(2)', 'acos(-2)', 'fact(1.5)', 'fact(-1)', 'tan(pi/2)',
    '1e309', '1e-'
  ]) {
    assert.throws(() => calculate(expression), Error, expression);
  }
});

test('multiplicação implícita e notação científica funcionam quando explícitas', () => {
  assert.equal(calculate('2*pi'), 2 * Math.PI);
  assert.equal(calculate('2*(3+4)'), 14);
  assert.equal(calculate('(2+3)*(4+5)'), 45);
  assert.equal(calculate('2*sin(0)'), 0);
  assert.equal(calculate('1.25e2+5'), 130);
  assert.equal(calculate('1e-3*1000'), 1);
});


test('modo angular em graus converte funções diretas e inversas', () => {
  closeTo(calculate('sin(90)', { angleMode: 'DEG' }), 1);
  closeTo(calculate('cos(180)', { angleMode: 'DEG' }), -1);
  closeTo(calculate('tan(45)', { angleMode: 'DEG' }), 1);
  closeTo(calculate('asin(1)', { angleMode: 'DEG' }), 90);
  closeTo(calculate('acos(0)', { angleMode: 'DEG' }), 90);
  closeTo(calculate('atan(1)', { angleMode: 'DEG' }), 45);
  assert.throws(() => calculate('sin(1)', { angleMode: 'GRAD' }), /Modo angular inválido/);
});

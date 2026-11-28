// Nur für die Web-Vorschau (Screenshots im Handyformat): Karten gibt es dort nicht, die Ansicht zeigt ein graues Feld.
const React = require('react');
const { View } = require('react-native');
const Box = React.forwardRef(function MapStub(props, ref) {
  React.useImperativeHandle(ref, () => ({ animateToRegion() {}, animateCamera() {}, fitToCoordinates() {} }));
  return React.createElement(View, { style: [props.style, { backgroundColor: '#2B3340' }] }, props.children);
});
const Noop = ({ children }) => null;
module.exports = { __esModule: true, default: Box, Marker: Noop, Circle: Noop, PROVIDER_DEFAULT: undefined };

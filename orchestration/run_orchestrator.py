#!/usr/bin/env python3
"""
Script simple para ejecutar el orquestador combinatorio
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from combinatorial_orchestrator import run_demo

if __name__ == "__main__":
    print("🎯 Ejecutando Orquestador Combinatorio")
    print("=" * 50)
    
    try:
        run_demo()
        print("\n✅ Orquestador ejecutado exitosamente")
    except Exception as e:
        print(f"\n❌ Error ejecutando orquestador: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

import React, { useState, useEffect } from "react";
import { storageAPI } from "../services/api";

const SampleForm = () => {
  const [refrigerateurs, setRefrigerateurs] = useState([]);
  const [etageres, setEtageres] = useState([]);
  const [racks, setRacks] = useState([]);
  const [boites, setBoites] = useState([]);
  const [ziplocs, setZiplocs] = useState([]);
  const [sampleTypes, setSampleTypes] = useState([]);

  const [formData, setFormData] = useState({
    labNo: "",
    spotNumber: "",
    sampleTypeId: "",
    refrigerateurId: "",
    etagereId: "",
    rackId: "",
    boiteId: "",
    ziplocId: ""
  });

  const [loading, setLoading] = useState({
    refrigerateurs: false,
    etageres: false,
    racks: false,
    boites: false,
    ziplocs: false,
    submit: false
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading((prev) => {
        return { ...prev, refrigerateurs: true };
      });

      const [typesResponse, unitsResponse] = await Promise.all([
        storageAPI.getSampleTypes(),
        storageAPI.getStorageUnits()
      ]);

      setSampleTypes(typesResponse.data.datas || []);
      setRefrigerateurs(unitsResponse.data.datas || []);
    } catch (error) {
      setMessage("Erreur lors du chargement des donnees initiales");
    } finally {
      setLoading((prev) => {
        return { ...prev, refrigerateurs: false };
      });
    }
  };

  const handleRefrigerateurChange = async (refrigerateurId) => {
    setFormData({
      ...formData,
      refrigerateurId: refrigerateurId,
      etagereId: "",
      rackId: "",
      boiteId: "",
      ziplocId: ""
    });

    setEtageres([]);
    setRacks([]);
    setBoites([]);
    setZiplocs([]);

    if (refrigerateurId) {
      setLoading((prev) => {
        return { ...prev, etageres: true };
      });
      try {
        const response = await storageAPI.getShelvesByStorageUnit(
          refrigerateurId
        );
        setEtageres(response.data.datas || []);
      } catch (error) {
        setMessage("Erreur lors du chargement des etageres");
      } finally {
        setLoading((prev) => {
          return { ...prev, etageres: false };
        });
      }
    }
  };

  const handleEtagereChange = async (etagereId) => {
    setFormData({
      ...formData,
      etagereId: etagereId,
      rackId: "",
      boiteId: "",
      ziplocId: ""
    });

    setRacks([]);
    setBoites([]);
    setZiplocs([]);

    if (etagereId) {
      setLoading((prev) => {
        return { ...prev, racks: true };
      });
      try {
        const response = await storageAPI.getBoxesByShelf(etagereId);
        setRacks(response.data.datas || []);
      } catch (error) {
        setMessage("Erreur lors du chargement des racks");
      } finally {
        setLoading((prev) => {
          return { ...prev, racks: false };
        });
      }
    }
  };

  const handleRackChange = async (rackId) => {
    setFormData({
      ...formData,
      rackId: rackId,
      boiteId: "",
      ziplocId: ""
    });

    setBoites([]);
    setZiplocs([]);

    if (rackId) {
      setLoading((prev) => {
        return { ...prev, boites: true };
      });
      try {
        const response = await storageAPI.getZiplocsByBox(rackId);
        setBoites(response.data.datas || []);
      } catch (error) {
        setMessage("Erreur lors du chargement des boites");
      } finally {
        setLoading((prev) => {
          return { ...prev, boites: false };
        });
      }
    }
  };

  const handleBoiteChange = async (boiteId) => {
    setFormData({
      ...formData,
      boiteId: boiteId,
      ziplocId: ""
    });
    setZiplocs([]);

    if (boiteId) {
      setLoading((prev) => {
        return { ...prev, ziplocs: true };
      });
      try {
        const response = await storageAPI.getZiplocsByBox(boiteId);
        setZiplocs(response.data.datas || []);
      } catch (error) {
        setMessage("Erreur lors du chargement des ziplocs");
      } finally {
        setLoading((prev) => {
          return { ...prev, ziplocs: false };
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");

    const newErrors = {};
    if (!formData.labNo)
      newErrors.labNo = "Le numero de laboratoire est requis";
    if (!formData.spotNumber)
      newErrors.spotNumber = "Le nombre de spots est requis";
    if (!formData.sampleTypeId)
      newErrors.sampleTypeId = "Le type d echantillon est requis";
    if (!formData.ziplocId) newErrors.ziplocId = "Le ziploc est requis";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading((prev) => {
      return { ...prev, submit: true };
    });

    try {
      const sampleData = {
        labNo: formData.labNo,
        spotNumber: parseInt(formData.spotNumber),
        sampleTypeId: parseInt(formData.sampleTypeId),
        ziplocId: parseInt(formData.ziplocId)
      };

      const response = await storageAPI.createSample(sampleData);

      if (response.data.success) {
        setMessage("Echantillon enregistre avec succes !");
        setFormData({
          labNo: "",
          spotNumber: "",
          sampleTypeId: "",
          refrigerateurId: "",
          etagereId: "",
          rackId: "",
          boiteId: "",
          ziplocId: ""
        });
        setEtageres([]);
        setRacks([]);
        setBoites([]);
        setZiplocs([]);
      } else {
        setMessage("Erreur: " + response.data.message);
      }
    } catch (error) {
      const errorMessage =
        error.response && error.response.data && error.response.data.message
          ? error.response.data.message
          : error.message;
      setMessage("Erreur: " + errorMessage);
    } finally {
      setLoading((prev) => {
        return { ...prev, submit: false };
      });
    }
  };

  const getInputClassName = (fieldName) => {
    let className = "form-input";
    if (errors[fieldName]) {
      className += " error";
    }
    return className;
  };

  const getSelectClassName = (fieldName) => {
    let className = "form-select";
    if (errors[fieldName]) {
      className += " error";
    }
    return className;
  };

  const getMessageClassName = () => {
    let className = "message";
    if (message.includes("succes")) {
      className += " success";
    } else {
      className += " error";
    }
    return className;
  };

  return (
    <div className="sample-form-container">
      <h1>Enregistrement d Echantillon DBS</h1>

      {message && <div className={getMessageClassName()}>{message}</div>}

      <form onSubmit={handleSubmit} className="sample-form">
        <div className="form-group">
          <label className="form-label">Numero de Laboratoire *</label>
          <input
            type="text"
            className={getInputClassName("labNo")}
            value={formData.labNo}
            onChange={(e) =>
              setFormData({ ...formData, labNo: e.target.value })
            }
            placeholder=""
          />
          {errors.labNo && <div className="error-message">{errors.labNo}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Nombre de Spots *</label>
          <input
            type="number"
            className={getInputClassName("spotNumber")}
            value={formData.spotNumber}
            onChange={(e) =>
              setFormData({ ...formData, spotNumber: e.target.value })
            }
            placeholder=""
            min="1"
          />
          {errors.spotNumber && (
            <div className="error-message">{errors.spotNumber}</div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Type d Echantillon *</label>
          <select
            className={getSelectClassName("sampleTypeId")}
            value={formData.sampleTypeId}
            onChange={(e) =>
              setFormData({ ...formData, sampleTypeId: e.target.value })
            }
          >
            <option value="">Selectionner...</option>
            {sampleTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.sampleTypeId && (
            <div className="error-message">{errors.sampleTypeId}</div>
          )}
        </div>

        <div className="cascade-section">
          <h3>Emplacement de Stockage</h3>

          <div className="form-group">
            <label className="form-label">Refrigerateur</label>
            <select
              className="form-select"
              value={formData.refrigerateurId}
              onChange={(e) => handleRefrigerateurChange(e.target.value)}
              disabled={loading.refrigerateurs}
            >
              <option value="">Selectionner...</option>
              {loading.refrigerateurs && (
                <option>Chargement des refrigerateurs...</option>
              )}
              {!loading.refrigerateurs &&
                refrigerateurs.map((refrig) => (
                  <option key={refrig.id} value={refrig.id}>
                    {refrig.identificationCode}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Etagere</label>
            <select
              className="form-select"
              value={formData.etagereId}
              onChange={(e) => handleEtagereChange(e.target.value)}
              disabled={!formData.refrigerateurId || loading.etageres}
            >
              <option value="">Selectionner...</option>
              {loading.etageres && <option>Chargement des etageres...</option>}
              {!loading.etageres &&
                etageres.map((etagere) => (
                  <option key={etagere.id} value={etagere.id}>
                    {etagere.label}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Rack</label>
            <select
              className="form-select"
              value={formData.rackId}
              onChange={(e) => handleRackChange(e.target.value)}
              disabled={!formData.etagereId || loading.racks}
            >
              <option value="">Selectionner...</option>
              {loading.racks && <option>Chargement des racks...</option>}
              {!loading.racks &&
                racks.map((rack) => (
                  <option key={rack.id} value={rack.id}>
                    {rack.label}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Boite</label>
            <select
              className="form-select"
              value={formData.boiteId}
              onChange={(e) => handleBoiteChange(e.target.value)}
              disabled={!formData.rackId || loading.boites}
            >
              <option value="">Selectionner...</option>
              {loading.boites && <option>Chargement des boites...</option>}
              {!loading.boites &&
                boites.map((boite) => (
                  <option key={boite.id} value={boite.id}>
                    {boite.label}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Ziploc *</label>
            <select
              className={getSelectClassName("ziplocId")}
              value={formData.ziplocId}
              onChange={(e) =>
                setFormData({ ...formData, ziplocId: e.target.value })
              }
              disabled={!formData.boiteId || loading.ziplocs}
            >
              <option value="">Selectionner...</option>
              {loading.ziplocs && <option>Chargement des ziplocs...</option>}
              {!loading.ziplocs &&
                ziplocs.map((ziploc) => (
                  <option key={ziploc.id} value={ziploc.id}>
                    {ziploc.label}
                  </option>
                ))}
            </select>
            {errors.ziplocId && (
              <div className="error-message">{errors.ziplocId}</div>
            )}
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={loading.submit}>
          {loading.submit ? "Enregistrement..." : "Enregistrer l Echantillon"}
        </button>
      </form>
    </div>
  );
};

export default SampleForm;
